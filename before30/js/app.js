/* ════════════════════════════════════════════════════════════════════
   BEFORE 30 — l'application
   Connexion (Firebase, le même projet que Minotor Trading), lecture du
   document users/{uid}, et une seule règle d'écriture : Before 30 n'écrit
   QUE son champ « before30 » (mergeFields). Le reste du document — comptes,
   comptabilité, réglages de Minotor — n'est jamais touché d'ici.
   ════════════════════════════════════════════════════════════════════ */
'use strict';

const VUES=['accueil','pockets','cap','objectifs','calendrier'];
const NOMS={accueil:'Accueil',pockets:'Pockets',cap:'Le cap',objectifs:'Objectifs',calendrier:'Calendrier'};
const E={vue:'accueil',B:null,compta:{},uid:null,email:'',nom:'',demo:false,
  mois:null,cal:null,pan:null,imp:null,attente:false,ecrit:null};
const QS=new URLSearchParams(location.search);
E.demo=QS.has('demo');

/* ── L'enregistrement : le champ before30, et lui seul ── */
var tSauve=null;
function etatSync(s){
  const el=document.getElementById('sync'); if(!el)return;
  el.className='sync '+s;
  el.setAttribute('data-tip',{ok:'Tout est enregistré',encours:'Enregistrement…',err:'Enregistrement impossible — vérifie ta connexion',demo:'Démo : rien n’est enregistré'}[s]||'');
  el.querySelector('span').textContent={ok:'Enregistré',encours:'Enregistrement…',err:'Hors ligne',demo:'Démo'}[s]||'';
}
function sauver(){
  if(E.demo){etatSync('demo');return}
  etatSync('encours'); clearTimeout(tSauve);
  tSauve=setTimeout(async function(){
    const copie=clone(E.B);
    try{
      const F=window.fb.fns;
      await F.setDoc(F.doc(window.fb.db,'users',E.uid),{before30:copie},{mergeFields:['before30']});
      E.ecrit=JSON.stringify(copie); tSauve=null; etatSync('ok');
    }catch(e){console.error('Before 30 · enregistrement :',e);tSauve=null;etatSync('err');toast('Enregistrement impossible','err')}
  },400);
}
function modifier(fn,o){
  fn(E.B); forme(E.B); sauver(); rendre(o);
}

/* ── Le rendu ── */
function focusCle(){
  const a=document.activeElement; if(!a||a===document.body)return null;
  const d=a.dataset||{};
  if(d.ch)return '[data-ch="'+d.ch+'"]'+(d.id?'[data-id="'+d.id+'"]':'')+(d.f?'[data-f="'+d.f+'"]':'');
  if(d.a)return '[data-a="'+d.a+'"]'+(d.id?'[data-id="'+d.id+'"]':'')+(d.v?'[data-v="'+d.v+'"]':'')+(d.d?'[data-d="'+d.d+'"]':'');
  if(a.id)return '#'+a.id;
  return null;
}
function rendre(o){
  o=o||{};
  if(!E.B)return;
  const cle=focusCle();
  const R=calc(E.B), F=flux(R);
  majCoque(R,F);
  const v=document.getElementById('vue');
  var h;
  if(E.vue==='pockets')h=vuePockets(R);
  else if(E.vue==='cap')h=vueCap(R,F,pont(F,E.compta));
  else if(E.vue==='objectifs')h=vueObjectifs(R,E.mois||auj().slice(0,7));
  else if(E.vue==='calendrier')h=vueCalendrier(R,E.cal||auj().slice(0,7));
  else h=vueAccueil(R,F);
  if(!o.anim)v.classList.remove('entre');
  v.innerHTML=h;
  v.setAttribute('data-vue',E.vue);
  lierCourbes(v); lierSalles(v);
  if(o.anim){void v.offsetWidth;v.classList.add('entre');compter(v)}
  if(E.pan){
    E.pan.D.corps.innerHTML=E.pan.type==='pocket'?pocketCorps(R,F,E.pan.id):jourCorps(R,F,E.pan.iso,E.pan.aj);
    if(E.pan.type==='jour')E.pan.D.el.querySelector('.dlg-s').textContent=sousJour(E.pan.iso);
    lierCourbes(E.pan.D.corps);
    if(o.panAnim)compter(E.pan.D.corps);
  }
  if(cle){const f=document.querySelector(cle);if(f&&f!==document.activeElement)try{f.focus({preventScroll:true})}catch(_){}}
}
function majCoque(R,F){
  const set=function(id,h){const el=document.getElementById(id);if(el)el.innerHTML=h};
  set('bar-cap',esc(eurC(R.totalSolde)));
  set('bar-cd',R.jours==null?'—':R.jours<0?'<b>'+(-R.jours)+'</b> jours dépassés':'<b>'+R.jours+'</b> jour'+(R.jours>1?'s':'')+' · '+esc(dt(R.B.date).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}).replace('.','')));
  document.querySelectorAll('.logo .lg-t').forEach(function(c){c.style.setProperty('--p',R.tempsFait==null?0:(R.tempsFait*100).toFixed(1))});
  const mc=auj().slice(0,7), nObj=R.B.goals.filter(function(g){return g.portee==='horizon'||g.mois===mc}).length;
  set('nv-pockets',esc(eurC(R.totalSolde)));
  set('nv-cap',F.autonomie==null?'':esc(duree(F.autonomie)));
  set('nv-objectifs',nObj?String(nObj):'');
  document.querySelectorAll('[data-nav]').forEach(function(b){
    const on=b.dataset.v===E.vue; b.classList.toggle('on',on);
    if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
  });
  const pil=document.querySelector('.cote .pil'), on=document.querySelector('.cote [data-nav].on');
  if(pil&&on){pil.style.transform='translateY('+on.offsetTop+'px)';pil.style.height=on.offsetHeight+'px'}
}
function allerVue(v,o){
  if(VUES.indexOf(v)<0)v='accueil';
  const change=v!==E.vue;
  E.vue=v;
  try{localStorage.setItem('b30-vue',v)}catch(_){}
  if(location.hash!=='#/'+v)history.replaceState(null,'','#/'+v+'');
  document.title=(v==='accueil'?'':NOMS[v]+' · ')+'Before 30';
  rendre({anim:true});
  if(change&&!(o&&o.garder))scrollTo({top:0,behavior:CALME?'auto':'smooth'});
}
addEventListener('hashchange',function(){const v=location.hash.replace(/^#\/?/,'');if(E.B&&v&&v!==E.vue)allerVue(v)});

/* ── Les gestes ── */
const ACT={
  vue:function(b){allerVue(b.dataset.v)},
  payout:function(){dlgPayout()},
  pocket:function(b){ouvrirPocket(b.dataset.id)},
  'import-choix':function(b){
    liste(b,POCKETS.map(function(p){return {v:p.id,l:p.l,sub:p.sub,c:TEINTES[p.id]}}),null,function(id){importOuvrir(id)});
  },
  import:function(b){importOuvrir(b.dataset.id)},
  pct:function(b){modifier(function(B){const p=B.pockets[b.dataset.id];p.pct=Math.max(0,Math.min(100,(Number(p.pct)||0)+ +b.dataset.d))})},
  echeance:function(b){calendrier(b,E.B.date,function(v){modifier(function(B){B.date=v});toast('Échéance : '+jourLong(v))})},
  'obj-dec':function(b){E.mois=moisDecale(E.mois||auj().slice(0,7),+b.dataset.d);rendre({anim:true})},
  'obj-auj':function(){E.mois=null;rendre({anim:true})},
  'obj-ajout':function(b){
    const p=b.dataset.p, g={id:uid(),portee:p,mois:E.mois||auj().slice(0,7),label:p==='mois'?'Objectif du mois':'Objectif Before 30',
      mesure:p==='mois'?'epargne':'solde',scope:'all',target:0};
    modifier(function(B){B.goals.push(g)});
    const n=document.querySelector('.obj-n[data-id="'+g.id+'"]');
    if(n){n.focus();n.select();n.closest('.obj').classList.add('neuf')}
  },
  'obj-set':function(b){modifier(function(B){const g=B.goals.find(function(x){return x.id===b.dataset.id});if(g)g[b.dataset.f]=b.dataset.v})},
  'obj-pocket':function(b){
    const g=E.B.goals.find(function(x){return x.id===b.dataset.id}); if(!g)return;
    liste(b,[{v:'all',l:'Toutes les pockets',c:'var(--b)'}].concat(POCKETS.map(function(p){return {v:p.id,l:p.l,c:TEINTES[p.id]}})),g.scope,
      function(v){modifier(function(){g.scope=v})});
  },
  'obj-mois':function(b){
    const g=E.B.goals.find(function(x){return x.id===b.dataset.id}); if(!g)return;
    calendrier(b,g.mois,function(v){modifier(function(){g.mois=v.slice(0,7)})},{mode:'mois'});
  },
  'obj-suppr':async function(b){
    const g=E.B.goals.find(function(x){return x.id===b.dataset.id}); if(!g)return;
    if(!await confirmer({titre:'Supprimer cet objectif ?',texte:'« '+(g.label||'Objectif')+' » disparaîtra. Les mouvements ne sont pas touchés.',ok:'Supprimer',danger:true}))return;
    modifier(function(B){B.goals=B.goals.filter(function(x){return x.id!==g.id})});
    toast('Objectif supprimé');
  },
  'cal-dec':function(b){E.cal=moisDecale(E.cal||auj().slice(0,7),+b.dataset.d);rendre({anim:true})},
  'cal-auj':function(){E.cal=null;rendre({anim:true})},
  jour:function(b){ouvrirJour(b.dataset.v)},
  'aj-pocket':function(b){E.pan.aj.pocket=b.dataset.v;rendre()},
  'aj-sens':function(b){E.pan.aj.sens=+b.dataset.v;rendre()},
  'aj-ok':function(){ajouterJour()},
  'mvt-ajout':function(b){
    const m={id:uid(),pocket:b.dataset.id,date:auj(),label:'',amount:0};
    modifier(function(B){B.moves.push(m)});
    const f=document.querySelector('[data-ch="mvt"][data-id="'+m.id+'"][data-f="label"]'); if(f)f.focus();
  },
  'mvt-date':function(b){
    const m=E.B.moves.find(function(x){return x.id===b.dataset.id}); if(!m)return;
    calendrier(b,m.date,function(v){modifier(function(){m.date=v})});
  },
  'mvt-suppr':function(b){
    const i=E.B.moves.findIndex(function(x){return x.id===b.dataset.id}); if(i<0)return;
    const m=E.B.moves[i];
    modifier(function(B){B.moves.splice(i,1)});
    toastAnnuler('Ligne supprimée · '+eur(m.amount),function(){modifier(function(B){B.moves.splice(Math.min(i,B.moves.length),0,m)})});
  },
  compte:function(b){menuCompte(b)},
  sortir:function(){sortir()}
};
document.addEventListener('click',function(e){
  const b=e.target.closest('[data-a]'); if(!b||b.disabled)return;
  const f=ACT[b.dataset.a]; if(!f)return;
  e.preventDefault(); f(b,e);
});
/* Les saisies : un nombre se tape à la française (virgule) ou à l'anglaise. */
const SAISIE={
  pct:function(el){const n=lireNombre(el.value);modifier(function(B){B.pockets[el.dataset.id].pct=Math.max(0,Math.min(100,n||0))})},
  cible:function(el){const n=lireNombre(el.value);modifier(function(B){B.pockets[el.dataset.id].target=Math.max(0,n||0)})},
  taux:function(el){const n=lireNombre(el.value);if(n>0&&n<10)modifier(function(B){B.taux=n});else rendre()},
  obj:function(el){
    const g=E.B.goals.find(function(x){return x.id===el.dataset.id}); if(!g)return;
    modifier(function(){g[el.dataset.f]=el.dataset.f==='target'?Math.max(0,lireNombre(el.value)||0):el.value});
  },
  mvt:function(el){
    const m=E.B.moves.find(function(x){return x.id===el.dataset.id}); if(!m)return;
    if(el.dataset.f==='amount'){const n=lireNombre(el.value);if(n==null){rendre();return}modifier(function(){m.amount=n})}
    else modifier(function(){m.label=el.value});
  }
};
document.addEventListener('change',function(e){
  const el=e.target.closest('[data-ch]'); if(!el)return;
  const f=SAISIE[el.dataset.ch]; if(f)f(el);
});
document.addEventListener('keydown',function(e){
  const el=e.target;
  if(e.key==='Enter'&&el.matches&&el.matches('input[data-ch]')){el.blur();e.preventDefault()}
  if(e.key==='Enter'&&el.matches&&el.matches('#aj-l,#aj-m')){ajouterJour();e.preventDefault()}
});

/* ── La suppression qu'on rattrape ── */
var annulerFn=null;
function toastAnnuler(msg,fn){
  toast(msg); annulerFn=fn;
  const t=document.getElementById('toast');
  const b=document.createElement('button'); b.className='btn mini'; b.textContent='Annuler';
  b.addEventListener('click',function(){if(annulerFn){annulerFn();annulerFn=null}t.className=''});
  t.appendChild(b);
}

/* ═══ LE PAYOUT — un montant, réparti tout seul ═══ */
function dlgPayout(){
  const st={dev:'EUR',v:'',date:auj()};
  const B=E.B;
  const D=dialogue({titre:'Nouveau payout',sous:'Un seul montant : il se répartit tout seul dans tes cinq pockets, selon tes parts.',cls:'payout',
    avant:'<span class="dlg-pic b">'+ico('eclair')+'</span>',
    corps:'<div class="po">'
      +'<div class="seg" role="radiogroup" aria-label="Devise"><button class="seg-b on" role="radio" aria-checked="true" data-dev="EUR">En euros</button>'
        +'<button class="seg-b" role="radio" aria-checked="false" data-dev="USD">En dollars</button></div>'
      +'<label class="po-m"><span class="po-u">€</span><input id="po-v" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Montant du payout" data-focus/></label>'
      +'<p class="po-conv" id="po-conv"></p>'
      +'<div class="po-d"><span>Date</span><button class="champ choix" id="po-date">'+ico('calendrier')+'<span>'+esc(jourLong(st.date))+'</span></button></div>'
      +'<div class="po-r" id="po-r"></div>'
    +'</div>',
    pied:'<button class="btn" data-fermer>Annuler</button><button class="btn prim" id="po-ok" disabled>Répartir</button>'});
  const el=D.el, inp=el.querySelector('#po-v');
  const brutEur=function(){const n=lireNombre(inp.value)||0;return st.dev==='USD'?n/(Number(B.taux)||B30_TAUX_DEFAUT):n};
  const maj=function(){
    const brut=brutEur();
    el.querySelector('.po-u').textContent=st.dev==='USD'?'$':'€';
    el.querySelector('#po-conv').innerHTML=st.dev==='USD'?(brut>0?'Soit <b>'+esc(eur(brut))+'</b> au taux de 1 € = '+String(B.taux).replace('.',',')+' $':'Converti au taux de 1 € = '+String(B.taux).replace('.',',')+' $'):'';
    el.querySelector('#po-r').innerHTML=POCKETS.map(function(p,i){
      const pct=Number(B.pockets[p.id].pct)||0, part=Math.round(brut*pct)/100;
      return '<div class="po-l" style="--c:'+TEINTES[p.id]+';--w:'+pct+'%;--i:'+i+'"><span class="po-n"><i></i>'+esc(p.l)+'</span>'
        +'<span class="po-b"><i></i></span><em>'+pct+' %</em><b>'+(brut>0?esc(eur(part)):'—')+'</b></div>';
    }).join('')
      +(Math.abs(POCKETS.reduce(function(s,p){return s+(Number(B.pockets[p.id].pct)||0)},0)-100)>0.001
        ?'<p class="po-att">'+ico('attention')+'Tes parts ne font pas 100 % : une partie du payout ne sera pas répartie.</p>':'');
    const ok=el.querySelector('#po-ok'); ok.disabled=!(brut>0);
    ok.textContent=brut>0?'Répartir '+eur(brut):'Répartir';
  };
  el.addEventListener('input',function(e){if(e.target===inp)maj()});
  el.addEventListener('click',function(e){
    const s=e.target.closest('[data-dev]');
    if(s){st.dev=s.dataset.dev;el.querySelectorAll('[data-dev]').forEach(function(x){const on=x===s;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});maj();inp.focus();return}
    const d=e.target.closest('#po-date');
    if(d)calendrier(d,st.date,function(v){st.date=v;d.querySelector('span').textContent=jourLong(v)});
  });
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();el.querySelector('#po-ok').click()}});
  el.querySelector('#po-ok').addEventListener('click',function(){
    const brut=Math.round(brutEur()*100)/100; if(!(brut>0))return;
    const dTxt=dt(st.date).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'});
    var n=0;
    modifier(function(B){
      POCKETS.forEach(function(p){
        const pct=Number(B.pockets[p.id].pct)||0, part=Math.round(brut*pct)/100;
        if(part<=0)return;
        B.moves.push({id:uid(),pocket:p.id,date:st.date,label:'Virement auto — '+pct+' % du payout du '+dTxt,amount:part,auto:true});
        n++;
      });
    },{anim:true});
    D.fermer();
    toast(eur(brut)+' réparti dans '+n+' pocket'+(n>1?'s':''));
  });
  maj();
}

/* ═══ LE DÉTAIL D'UNE POCKET, UNE JOURNÉE ═══ */
function ouvrirPocket(id){
  const p=pocket(id);
  if(E.pan)E.pan.D.fermer();
  const D=dialogue({panneau:true,titre:p.l,sous:p.sub,couleur:TEINTES[id],
    avant:'<span class="dlg-pic" style="--c:'+TEINTES[id]+'">'+ico('pockets')+'</span>',
    onFermer:function(){if(E.pan&&E.pan.D===D)E.pan=null}});
  E.pan={type:'pocket',id:id,D:D};
  rendre({panAnim:true});
}
function sousJour(iso){
  const l=E.B.moves.filter(function(m){return String(m.date||'').slice(0,10)===iso});
  var net=0; l.forEach(function(m){net+=Number(m.amount)||0});
  return l.length?l.length+' mouvement'+(l.length>1?'s':'')+' · net '+eurC(net):'Aucun mouvement ce jour-là'+(iso===auj()?' · aujourd’hui':'');
}
function ouvrirJour(iso){
  if(E.pan)E.pan.D.fermer();
  const D=dialogue({panneau:true,titre:jourLong(iso),sous:sousJour(iso),
    avant:'<span class="dlg-pic b">'+ico('calendrier')+'</span>',
    onFermer:function(){if(E.pan&&E.pan.D===D)E.pan=null}});
  E.pan={type:'jour',iso:iso,D:D,aj:{pocket:'charges',sens:-1}};
  rendre({panAnim:true});
}
function ajouterJour(){
  if(!E.pan||E.pan.type!=='jour')return;
  const l=document.getElementById('aj-l'), m=document.getElementById('aj-m');
  const n=lireNombre(m&&m.value);
  if(!n){if(m){m.focus();m.classList.add('secoue');setTimeout(function(){m.classList.remove('secoue')},500)}return}
  const A=E.pan.aj, iso=E.pan.iso;
  modifier(function(B){B.moves.push({id:uid(),pocket:A.pocket,date:iso,label:(l&&l.value||'').trim(),amount:A.sens*Math.abs(n)})});
  toast((A.sens<0?'Sortie':'Entrée')+' ajoutée · '+pocket(A.pocket).l);
  const l2=document.getElementById('aj-l'); if(l2)l2.focus();
}

/* ═══ L'IMPORT D'UN RELEVÉ — rien n'est écrit avant ta validation ═══ */
var impFichier=null;
function importOuvrir(id){
  if(!impFichier){
    impFichier=document.createElement('input'); impFichier.type='file'; impFichier.hidden=true;
    impFichier.accept='.csv,.txt,.pdf,text/csv,text/plain,application/pdf';
    document.body.appendChild(impFichier);
  }
  impFichier.onchange=function(){
    const f=impFichier.files&&impFichier.files[0]; impFichier.value='';
    if(f)importFichier(id,f);
  };
  impFichier.click();
}
function importFichier(id,f){
  const fr=new FileReader();
  fr.onerror=function(){alerte('Fichier illisible','Ce fichier n’a pas pu être lu.','err')};
  if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){
    fr.onload=function(){
      pdfLire(fr.result).then(function(ops){
        if(!ops.length){alerte('Rien à lire','Aucune opération reconnue dans ce PDF.','err');return}
        E.imp={mode:'pdf',pocket:id,nom:f.name,ops:ops,inverse:false,chaine:pdfChaine(ops)};
        importDialogue();
      }).catch(function(e){
        alerte('PDF illisible',e&&e.message==='reseau'?'La bibliothèque de lecture des PDF n’a pas pu être chargée — vérifie ta connexion, puis réessaie.':'Ce PDF n’a pas pu être lu.','err');
      });
    };
    fr.readAsArrayBuffer(f);
  }else{
    fr.onload=function(){importTexte(id,f.name,String(fr.result||''))};
    fr.readAsText(f,'utf-8');
  }
}
function importTexte(id,nom,texte){
  const brut=String(texte).replace(/^﻿/,'').split(/\r\n|\r|\n/).filter(function(l){return l.trim()!==''});
  if(!brut.length){alerte('Fichier vide','Ce fichier ne contient aucune ligne.','err');return}
  const sep=impSeparateur(brut), table=impCsv(brut.join('\n'),sep), Ent=impEntete(table);
  if(!Ent.larg){alerte('Aucun tableau','Aucun tableau reconnaissable dans ce fichier.','err');return}
  const corps=table.filter(function(l,i){return l.length===Ent.larg&&i>Ent.idx});
  if(!corps.length){alerte('Aucune ligne','Aucune ligne exploitable dans ce fichier.','err');return}
  const entetes=Ent.idx>=0?table[Ent.idx].map(function(x){return String(x).trim()}):corps[0].map(function(_,i){return 'Colonne '+(i+1)});
  E.imp={mode:'csv',pocket:id,nom:nom,entetes:entetes,lignes:corps,sep:sep,cols:impDevineCols(entetes,corps),inverse:false};
  importDialogue();
}
function importCalc(){
  const I=E.imp; if(!I)return null;
  const deja={};
  E.B.moves.forEach(function(m){const k=impSig(m.pocket,{date:String(m.date||'').slice(0,10),amount:Number(m.amount)||0,label:m.label||''});deja[k]=(deja[k]||0)+1});
  const neuf=[],double=[],illisible=[],vus={};
  const source=I.mode==='pdf'?I.ops.map(function(o){return {date:o.date,label:o.label,amount:I.inverse?-o.amount:o.amount}}):I.lignes;
  source.forEach(function(l){
    const r=I.mode==='pdf'?(l.amount?l:null):impLigne(l,I.cols,I.inverse);
    if(!r){illisible.push(l);return}
    const sig=impSig(I.pocket,r); vus[sig]=(vus[sig]||0)+1;
    if(vus[sig]<=(deja[sig]||0)){double.push(r);return}
    neuf.push(r);
  });
  return {neuf:neuf,double:double,illisible:illisible,somme:neuf.reduce(function(s,r){return s+r.amount},0)};
}
function importDialogue(){
  const I=E.imp, p=pocket(I.pocket), n=I.mode==='pdf'?I.ops.length:I.lignes.length;
  const D=dialogue({titre:'Importer un relevé',sous:p.l+' · '+I.nom+' · '+n+' opération'+(n>1?'s':'')+' lue'+(n>1?'s':''),large:true,couleur:TEINTES[I.pocket],cls:'imp',
    avant:'<span class="dlg-pic" style="--c:'+TEINTES[I.pocket]+'">'+ico('import')+'</span>',
    corps:'<div id="imp-c"></div>',
    pied:'<button class="btn" data-fermer>Annuler</button><button class="btn prim" id="imp-ok">Importer</button>',
    onFermer:function(){E.imp=null}});
  const rendreImp=function(){
    const R=importCalc(), c=D.el.querySelector('#imp-c');
    var h='<p class="imp-l">'+(I.mode==='pdf'?'La mise en page du relevé désigne elle-même ses colonnes — il n’y a rien à régler. ':'Chaque banque exporte à sa façon — si une colonne est mal devinée, corrige-la ici : l’aperçu se recalcule aussitôt. ')
      +'<b>Rien n’est écrit avant ta validation.</b></p>';
    if(I.mode==='pdf'){
      const ch=I.chaine, sain=ch.vus>0&&ch.ruptures===0;
      h+='<div class="preuve '+(sain?'ok':ch.vus?'ko':'')+'">'+ico(sain?'coche':ch.vus?'attention':'info')+'<span>'+(sain
        ?'<b>Relevé lu de bout en bout.</b> Chaque solde du relevé découle du précédent — les '+I.ops.length+' opérations sont là, aucune n’a été manquée ni mal lue.'
        :ch.vus?'<b>'+ch.ruptures+' rupture'+(ch.ruptures>1?'s':'')+' dans l’enchaînement des soldes.</b> Des opérations ont pu être mal lues — vérifie l’aperçu avant d’importer.'
        :'<b>Relevé lu.</b> Il ne porte pas de solde courant : la lecture n’a pas pu être vérifiée par l’arithmétique — parcours l’aperçu.')+'</span></div>';
    }else{
      const col=function(ch,lab,aide){
        const v=I.cols[ch], txt=v>=0?(I.entetes[v]||'Colonne '+(v+1)):'— aucune —';
        return '<label class="imp-c"><span>'+esc(lab)+'</span><button class="champ choix" data-col="'+ch+'" aria-haspopup="listbox">'+esc(txt)+ico('bas','fl')+'</button>'+(aide?'<em>'+esc(aide)+'</em>':'')+'</label>';
      };
      h+='<div class="imp-cols">'+col('date','Date')+col('label','Libellé')+col('amount','Montant signé','− pour une sortie')+col('debit','Débit','si le montant est sur deux colonnes')+col('credit','Crédit','si le montant est sur deux colonnes')+'</div>'
        +'<button class="inter" role="switch" aria-checked="'+I.inverse+'" data-inv><i></i><span>Inverser les signes <em>si ta banque note les sorties en positif</em></span></button>';
    }
    h+='<div class="instr nu">'
      +inst('À importer','<b class="nb hausse">'+R.neuf.length+'</b>','lignes retenues')
      +inst('Déjà présentes','<b class="nb">'+R.double.length+'</b>','ignorées, pas de doublon')
      +inst('Non lues','<b class="nb'+(R.illisible.length?' baisse':'')+'">'+R.illisible.length+'</b>','ni date ni montant trouvés')
      +inst('Effet sur la pocket','<b class="nb '+(R.somme>0?'hausse':R.somme<0?'baisse':'')+'">'+esc(eurS(R.somme))+'</b>','somme des lignes retenues')
    +'</div>';
    const ap=R.neuf.slice(0,12);
    h+='<div class="imp-ap">'+(ap.length?ap.map(function(r){
        return '<div class="mvt"><span class="mvt-d">'+esc(jourCourt(r.date))+'</span><span class="mvt-l">'+esc(r.label||'—')+'</span>'
          +'<span class="mvt-v '+(r.amount>0?'hausse':'baisse')+'">'+(r.amount>0?'+':'')+esc(eur(r.amount))+'</span></div>';
      }).join('')+(R.neuf.length>ap.length?'<p class="imp-plus">… et '+(R.neuf.length-ap.length)+' autres</p>':'')
      :'<div class="vide">Aucune ligne retenue — vérifie les colonnes ci-dessus.</div>')+'</div>';
    c.innerHTML=h;
    const ok=D.el.querySelector('#imp-ok');
    ok.disabled=!R.neuf.length;
    ok.textContent=R.neuf.length?'Importer '+R.neuf.length+' ligne'+(R.neuf.length>1?'s':''):'Rien à importer';
  };
  D.el.addEventListener('click',function(e){
    const b=e.target.closest('[data-col]');
    if(b){
      const ch=b.dataset.col;
      liste(b,[{v:-1,l:'— aucune —'}].concat(I.entetes.map(function(h,i){
        const ex=(I.lignes[0]||[])[i];
        return {v:i,l:h||'Colonne '+(i+1),sub:ex!=null&&String(ex).trim()?String(ex).trim().slice(0,32):''};
      })),I.cols[ch],function(v){I.cols[ch]=+v;rendreImp()});
      return;
    }
    if(e.target.closest('[data-inv]')){I.inverse=!I.inverse;rendreImp();const s=D.el.querySelector('[data-inv]');if(s)s.focus()}
  });
  D.el.querySelector('#imp-ok').addEventListener('click',function(){
    const R=importCalc(); if(!R||!R.neuf.length)return;
    const pk=I.pocket;
    modifier(function(B){R.neuf.forEach(function(r){B.moves.push({id:uid(),pocket:pk,date:r.date,label:r.label,amount:r.amount,src:'import'})})},{anim:true});
    D.fermer();
    toast(R.neuf.length+' ligne'+(R.neuf.length>1?'s':'')+' importée'+(R.neuf.length>1?'s':'')+' dans '+pocket(pk).l);
  });
  rendreImp();
}
/* Un relevé lâché sur une pocket ouverte entre dans cette pocket. */
document.addEventListener('dragover',function(e){if(E.B&&e.dataTransfer&&[].indexOf.call(e.dataTransfer.types||[],'Files')>=0){e.preventDefault();document.documentElement.classList.toggle('depot',!!(E.pan&&E.pan.type==='pocket'))}});
document.addEventListener('dragleave',function(e){if(!e.relatedTarget)document.documentElement.classList.remove('depot')});
document.addEventListener('drop',function(e){
  if(!e.dataTransfer||!e.dataTransfer.files||!e.dataTransfer.files.length)return;
  e.preventDefault(); document.documentElement.classList.remove('depot');
  if(E.B&&E.pan&&E.pan.type==='pocket')importFichier(E.pan.id,e.dataTransfer.files[0]);
  else if(E.B)toast('Ouvre une pocket, puis dépose ton relevé dessus','err');
});

/* ═══ LE COMPTE ═══ */
function menuCompte(b){
  const el=popOuvrir(b,'<div class="menu">'
    +'<div class="menu-h"><b>'+esc(E.nom||'Before 30')+'</b><span>'+esc(E.demo?'Démo · données fictives':E.email)+'</span></div>'
    +'<a class="menu-i" href="https://minotortrading.com" target="_blank" rel="noopener">'+ico('minotor')+'Minotor Trading<em>↗</em></a>'
    +(E.demo?'<a class="menu-i" href="./">'+ico('sortie')+'Quitter la démo</a>':'<button class="menu-i" data-a="sortir">'+ico('sortie')+'Se déconnecter</button>')
    +'</div>','pop-menu');
  const f=el.querySelector('.menu-i'); if(f)f.focus({preventScroll:true});
}
async function sortir(){
  popFermer();
  if(E.demo){location.href='./';return}
  try{if(tSauve){clearTimeout(tSauve);tSauve=null;await window.fb.fns.setDoc(window.fb.fns.doc(window.fb.db,'users',E.uid),{before30:clone(E.B)},{mergeFields:['before30']})}}catch(_){}
  if(E.stop)E.stop();
  await window.fb.fns.signOut(window.fb.auth);
  location.replace('./');
}

/* ═══ L'ENTRÉE ═══ */
function ecran(nom){
  document.body.setAttribute('data-ecran',nom);
}
function bootFin(fn){
  const b=document.getElementById('boot');
  const reste=Math.max(0,(CALME?0:1500)-(performance.now()-(window.B30_T0||0)));
  setTimeout(function(){
    if(fn)fn();
    if(b){b.classList.add('sort');setTimeout(function(){b.remove()},CALME?0:700)}
  },reste);
}
function lancerApp(){
  const v=location.hash.replace(/^#\/?/,'');
  var depart=VUES.indexOf(v)>=0?v:'accueil';
  if(VUES.indexOf(v)<0){try{const s=localStorage.getItem('b30-vue');if(VUES.indexOf(s)>=0)depart=s}catch(_){}}
  ecran('app');
  E.vue=depart;
  document.getElementById('sync').hidden=false;
  etatSync(E.demo?'demo':'ok');
  const ini=(E.nom||E.email||'B').trim().charAt(0).toUpperCase();
  document.getElementById('moi').textContent=ini;
  document.documentElement.classList.toggle('demo',E.demo);
  allerVue(depart,{garder:true});
}
function demarrerDemo(){
  const D=donneesDemo();
  E.B=D.B; E.compta=D.compta; E.nom='Démo'; E.email='';
  bootFin(lancerApp);
}
async function entrer(user){
  E.uid=user.uid; E.email=String(user.email||'').toLowerCase(); E.nom=user.displayName||'';
  if(B30_EMAILS.indexOf(E.email)<0){
    bootFin(function(){
      document.getElementById('prive-mail').textContent=E.email;
      ecran('prive');
    });
    return;
  }
  const F=window.fb.fns, ref=F.doc(window.fb.db,'users',user.uid);
  try{
    const s=await F.getDoc(ref);
    const d=s.exists()?s.data():{};
    E.B=forme(clone(d.before30||{})); E.compta=d.accounting||{};
    if(!E.nom&&d.profil&&d.profil.prenom)E.nom=d.profil.prenom+(d.profil.nom?' '+d.profil.nom:'');
    E.ecrit=JSON.stringify(E.B);
  }catch(e){
    console.error('Before 30 · lecture :',e);
    bootFin(function(){ecran('acces');accesMsg('Tes données n’ont pas pu être lues ('+(e&&e.code||'erreur')+'). Recharge la page.','err')});
    return;
  }
  // Un autre appareil écrit : on suit, sauf pendant une saisie en cours.
  E.stop=F.onSnapshot(ref,function(s){
    if(s.metadata.hasPendingWrites||tSauve)return;
    const d=s.data()||{};
    E.compta=d.accounting||{};
    const nouv=forme(clone(d.before30||{})), txt=JSON.stringify(nouv);
    if(txt===JSON.stringify(E.B))return;
    E.B=nouv; E.ecrit=txt;
    const a=document.activeElement;
    if(a&&a.matches&&a.matches('input')){E.attente=true;return}
    rendre();
  },function(e){console.warn('Before 30 · suivi :',e&&e.code)});
  bootFin(lancerApp);
}
document.addEventListener('focusout',function(){
  if(E.attente)setTimeout(function(){if(!document.activeElement||!document.activeElement.matches('input')){E.attente=false;rendre()}},0);
});

/* ── L'écran d'accès ── */
function accesMsg(t,type){
  const m=document.getElementById('acc-msg');
  m.textContent=t||''; m.className='acc-msg'+(t?' vu '+(type||''):'');
}
function occupe(b,oui){b.disabled=oui;b.classList.toggle('roue',oui)}
const ERREURS={
  'auth/invalid-credential':'E-mail ou mot de passe incorrect.','auth/wrong-password':'E-mail ou mot de passe incorrect.',
  'auth/user-not-found':'Aucun compte avec cet e-mail.','auth/invalid-email':'Cette adresse e-mail n’est pas valide.',
  'auth/too-many-requests':'Trop de tentatives : réessaie dans quelques minutes.','auth/network-request-failed':'Pas de connexion internet.',
  'auth/popup-closed-by-user':'','auth/cancelled-popup-request':'',
  'auth/unauthorized-domain':'Google n’est pas encore autorisé sur cette adresse : connecte-toi avec ton e-mail et ton mot de passe (les mêmes que sur Minotor Trading).'
};
function erreurTxt(e){const c=e&&e.code;return c in ERREURS?ERREURS[c]:'Connexion impossible ('+(c||'erreur')+').'}
function lierAcces(){
  const f=document.getElementById('acc-f');
  f.addEventListener('submit',async function(e){
    e.preventDefault();
    const b=document.getElementById('acc-ok'), m=document.getElementById('acc-mail').value.trim(), p=document.getElementById('acc-mdp').value;
    if(!m||!p){accesMsg('Renseigne ton e-mail et ton mot de passe.','err');return}
    if(!window.fb){accesMsg('La connexion n’est pas encore prête — vérifie ta connexion internet.','err');return}
    occupe(b,true); accesMsg('');
    try{await window.fb.fns.signInWithEmailAndPassword(window.fb.auth,m,p)}
    catch(er){accesMsg(erreurTxt(er),'err')}
    occupe(b,false);
  });
  document.getElementById('acc-g').addEventListener('click',async function(){
    if(!window.fb){accesMsg('La connexion n’est pas encore prête — vérifie ta connexion internet.','err');return}
    const F=window.fb.fns, pr=new F.GoogleAuthProvider();
    accesMsg('');
    try{await F.signInWithPopup(window.fb.auth,pr)}
    catch(er){
      if(er&&(er.code==='auth/popup-blocked'||er.code==='auth/operation-not-supported-in-this-environment')){try{await F.signInWithRedirect(window.fb.auth,pr)}catch(e2){accesMsg(erreurTxt(e2),'err')}}
      else{const t=erreurTxt(er);if(t)accesMsg(t,'err')}
    }
  });
  document.getElementById('acc-oubli').addEventListener('click',async function(){
    const m=document.getElementById('acc-mail').value.trim();
    if(!m){accesMsg('Écris ton e-mail, puis clique à nouveau sur « Mot de passe oublié ».','info');document.getElementById('acc-mail').focus();return}
    try{await window.fb.fns.sendPasswordResetEmail(window.fb.auth,m);accesMsg('Un lien pour choisir un nouveau mot de passe vient de partir vers '+m+'.','ok')}
    catch(er){accesMsg(erreurTxt(er),'err')}
  });
  document.getElementById('acc-oeil').addEventListener('click',function(){
    const i=document.getElementById('acc-mdp'), v=i.type==='password';
    i.type=v?'text':'password'; this.setAttribute('aria-pressed',v); this.setAttribute('data-tip',v?'Masquer':'Afficher');
  });
}
function demarrer(){
  lierAcces();
  document.getElementById('prive-sortir').addEventListener('click',function(){window.fb.fns.signOut(window.fb.auth).then(function(){location.replace('./')})});
  if(E.demo){demarrerDemo();return}
  var pret=false;
  const go=function(){
    if(pret)return; pret=true;
    const F=window.fb.fns;
    F.getRedirectResult(window.fb.auth).catch(function(e){const t=erreurTxt(e);if(t)accesMsg(t,'err')});
    F.onAuthStateChanged(window.fb.auth,function(u){
      if(u){if(!E.uid)entrer(u)}
      else{E.uid=null;bootFin(function(){ecran('acces');const m=document.getElementById('acc-mail');if(m&&matchMedia('(pointer:fine)').matches)m.focus()})}
    });
  };
  if(window.fb)go(); else addEventListener('fb-pret',go);
  // Firebase injoignable : l'écran d'accès le dit au lieu de tourner sans fin.
  setTimeout(function(){if(!pret){bootFin(function(){ecran('acces');accesMsg('Impossible de joindre le service de connexion — vérifie ta connexion internet, puis recharge.','err')})}},12000);
}
demarrer();
