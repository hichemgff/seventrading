/* ═══ MINOTOR — LE CALENDRIER ET L'HORLOGE MAISON ═══
   Aucun sélecteur de date, de mois ou d'heure du navigateur : chaque
   <input type="date|month|time"> garde sa valeur, sa saisie au clavier et ses
   événements, mais c'est notre fenêtre de verre qui s'ouvre — à la souris, au
   doigt et au clavier (Espace, Alt+↓, F4). Choisir écrit la valeur et envoie
   « input » puis « change », comme le navigateur. Un champ data-natif est laissé
   tel quel. */
(function(){
  var TYPES={date:1,month:1,time:1};
  var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  var MC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  var JS=['L','M','M','J','V','S','D'];
  var CHAMPS=new Set(), pop=null;
  function z(n){return (n<10?'0':'')+n}
  function auj(){try{if(typeof todayISO==='function')return todayISO()}catch(e){}var d=new Date();return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())}
  function iso(a,m,j){return a+'-'+z(m+1)+'-'+z(j)}
  function lire(v){var m=/^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(v||'');return m?{a:+m[1],m:+m[2]-1,j:m[3]?+m[3]:1}:null}
  function dansBornes(inp,v){return (!inp.min||v>=inp.min.slice(0,v.length))&&(!inp.max||v<=inp.max.slice(0,v.length))}

  function equiper(inp){
    if(!inp||inp._jdDt||!TYPES[inp.type]||inp.hasAttribute('data-natif'))return;
    inp._jdDt=1; inp.classList.add('jd-dt','jd-dt-'+inp.type); inp.setAttribute('aria-haspopup','dialog'); CHAMPS.add(inp);
    // La bulle du navigateur (title) devient une bulle maison.
    if(inp.title&&!inp.hasAttribute('data-tip')){inp.setAttribute('data-tip',inp.title);inp.removeAttribute('title')}
  }
  function ecrire(inp,v){
    if(inp.value===v)return;
    inp.value=v;
    inp.dispatchEvent(new Event('input',{bubbles:true}));
    inp.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function fermer(rendre){
    if(!pop)return; var p=pop; pop=null; p.el.remove();
    if(rendre&&p.inp.isConnected&&!matchMedia('(pointer:coarse)').matches)try{p.inp.focus({preventScroll:true})}catch(e){}
  }
  function placer(el,cible){
    var r=cible.getBoundingClientRect(), w=el.offsetWidth, h=el.offsetHeight, bas=innerHeight-r.bottom-8;
    el.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left))+'px';
    el.style.top=(bas>=h||bas>r.top?r.bottom+6:Math.max(8,r.top-h-6))+'px';
  }

  /* ── Le calendrier (date) et la grille des mois (month) ── */
  function rendreDate(){
    var p=pop, a=p.vue.a, m=p.vue.m, sel=p.inp.value, t=auj();
    var premier=(new Date(Date.UTC(a,m,1)).getUTCDay()+6)%7, nb=new Date(Date.UTC(a,m+1,0)).getUTCDate();
    var cases='';
    for(var i=0;i<42;i++){
      var d=new Date(Date.UTC(a,m,1-premier+i)), v=d.toISOString().slice(0,10), dehors=d.getUTCMonth()!==m, ok=dansBornes(p.inp,v);
      cases+='<button type="button" data-v="'+v+'" tabindex="'+(v===p.focus?0:-1)+'" class="'+(dehors?'hors ':'')+(v===sel?'on ':'')+(v===t?'auj':'')+'"'
        +(ok?'':' disabled')+' aria-label="'+d.getUTCDate()+' '+MOIS[d.getUTCMonth()]+' '+d.getUTCFullYear()+'"'+(v===sel?' aria-selected="true"':'')+'>'+d.getUTCDate()+'</button>';
    }
    p.el.innerHTML='<div class="jd-cal-h"><button type="button" class="jd-cal-n" data-n="-1" aria-label="Mois précédent">‹</button>'
      +'<b>'+MOIS[m]+' '+a+'</b><button type="button" class="jd-cal-n" data-n="1" aria-label="Mois suivant">›</button></div>'
      +'<div class="jd-cal-j">'+JS.map(function(x){return '<span>'+x+'</span>'}).join('')+'</div>'
      +'<div class="jd-cal-g" role="grid">'+cases+'</div>'
      +'<div class="jd-cal-p"><button type="button" data-a="auj">Aujourd’hui</button>'+(p.inp.required?'':'<button type="button" data-a="vide">Effacer</button>')+'</div>';
  }
  function rendreMois(){
    var p=pop, a=p.vue.a, sel=p.inp.value, t=auj().slice(0,7);
    p.el.innerHTML='<div class="jd-cal-h"><button type="button" class="jd-cal-n" data-n="-12" aria-label="Année précédente">‹</button>'
      +'<b>'+a+'</b><button type="button" class="jd-cal-n" data-n="12" aria-label="Année suivante">›</button></div>'
      +'<div class="jd-cal-ms">'+MC.map(function(x,i){var v=a+'-'+z(i+1);
        return '<button type="button" data-v="'+v+'" tabindex="'+(v===p.focus?0:-1)+'" class="'+(v===sel?'on ':'')+(v===t?'auj':'')+'"'+(dansBornes(p.inp,v)?'':' disabled')+'>'+x+'</button>'}).join('')+'</div>'
      +'<div class="jd-cal-p"><button type="button" data-a="auj">Ce mois-ci</button>'+(p.inp.required?'':'<button type="button" data-a="vide">Effacer</button>')+'</div>';
  }
  /* ── L'horloge (time) : deux colonnes, heures et minutes ── */
  function rendreHeure(){
    var p=pop, v=/^(\d{2}):(\d{2})/.exec(p.inp.value||''), h=v?+v[1]:-1, mi=v?+v[2]:-1;
    var pas=Math.max(1,Math.round((+p.inp.step||60)/60))|0; if(pas>30)pas=1;
    var H='',M='';
    for(var i=0;i<24;i++)H+='<button type="button" data-h="'+i+'" class="'+(i===h?'on':'')+'">'+z(i)+'</button>';
    for(var k=0;k<60;k+=pas)M+='<button type="button" data-m="'+k+'" class="'+(k===mi?'on':'')+'">'+z(k)+'</button>';
    p.el.innerHTML='<div class="jd-hr-c"><div class="jd-hr-t">Heure</div><div class="jd-hr-l" data-col="h">'+H+'</div></div>'
      +'<div class="jd-hr-c"><div class="jd-hr-t">Minutes</div><div class="jd-hr-l" data-col="m">'+M+'</div></div>'
      +'<div class="jd-cal-p"><button type="button" data-a="maint">Maintenant</button>'+(p.inp.required?'':'<button type="button" data-a="vide">Effacer</button>')+'</div>';
    p.el.querySelectorAll('.jd-hr-l').forEach(function(l){var o=l.querySelector('.on');if(o)l.scrollTop=o.offsetTop-l.clientHeight/2+o.offsetHeight/2});
  }
  function rendre(){
    if(pop.inp.type==='date')rendreDate();else if(pop.inp.type==='month')rendreMois();else rendreHeure();
  }
  function focusJour(){var b=pop&&pop.el.querySelector('[data-v="'+pop.focus+'"]');if(b)b.focus({preventScroll:true})}

  function ouvrir(inp,clavier){
    if(inp.disabled||inp.readOnly)return;
    fermer();
    var el=document.createElement('div'); el.className='jd-cal jd-cal-'+inp.type; el.setAttribute('role','dialog'); el.setAttribute('data-casse','non');
    el.setAttribute('aria-label',inp.type==='time'?'Choisir une heure':inp.type==='month'?'Choisir un mois':'Choisir une date');
    var d=lire(inp.value)||lire(auj());
    pop={el:el,inp:inp,vue:{a:d.a,m:d.m},focus:inp.type==='month'?(inp.value||auj().slice(0,7)):(inp.value||auj())};
    document.body.appendChild(el); rendre(); placer(el,inp);
    el.addEventListener('mousedown',function(e){if(!e.target.closest('.jd-hr-l'))e.preventDefault()});
    el.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b||b.disabled)return;
      var p=pop; if(!p)return;
      if(b.dataset.n){var n=+b.dataset.n;if(Math.abs(n)===12)p.vue.a+=n/12;else{p.vue.m+=n;if(p.vue.m<0){p.vue.m=11;p.vue.a--}if(p.vue.m>11){p.vue.m=0;p.vue.a++}}rendre();placer(el,inp);return}
      if(b.dataset.v){ecrire(inp,b.dataset.v);fermer(true);return}
      if(b.dataset.h!=null||b.dataset.m!=null){
        var v=/^(\d{2}):(\d{2})/.exec(inp.value||''), h=v?+v[1]:0, mi=v?+v[2]:0;
        if(b.dataset.h!=null)h=+b.dataset.h; else mi=+b.dataset.m;
        ecrire(inp,z(h)+':'+z(mi));
        if(b.dataset.m!=null)fermer(true);else rendreHeure();
        return;
      }
      var a=b.dataset.a;
      if(a==='vide'){ecrire(inp,'');fermer(true)}
      else if(a==='auj'){var t=auj();ecrire(inp,inp.type==='month'?t.slice(0,7):t);fermer(true)}
      else if(a==='maint'){var n2=new Date();try{if(typeof parisNow==='function')n2=parisNow()}catch(_){}ecrire(inp,z(n2.getHours())+':'+z(n2.getMinutes()));fermer(true)}
    });
    if(clavier){if(inp.type==='time'){var o=el.querySelector('.jd-hr-l .on')||el.querySelector('.jd-hr-l button');if(o)o.focus({preventScroll:true})}else focusJour()}
  }

  /* ── Les gestes ── */
  function pourChamp(t){return t&&t.classList&&t.classList.contains('jd-dt')?t:null}
  document.addEventListener('mousedown',function(e){
    // Un panneau retiré par quelqu'un d'autre (Échap d'une fenêtre…) ne compte plus comme ouvert.
    if(pop&&!pop.el.isConnected)pop=null;
    if(pop&&!pop.el.contains(e.target)&&e.target!==pop.inp)fermer();
    var i=pourChamp(e.target);
    if(i&&e.button===0){
      e.preventDefault();   // pas de fenêtre du navigateur
      try{i.focus({preventScroll:true})}catch(_){}
      if(pop&&pop.inp===i)fermer();else ouvrir(i,false);
    }
  },true);
  // Firefox et Safari ouvrent aussi leur fenêtre au clic.
  document.addEventListener('click',function(e){
    if(pourChamp(e.target)){e.preventDefault();return}
    if(!matchMedia('(pointer:coarse)').matches||(pop&&pop.el.contains(e.target)))return;
    // Au doigt, le champ ne prend pas le geste (CSS) : on retrouve celui qui est dessous.
    var x=e.clientX,y=e.clientY,s=null;
    CHAMPS.forEach(function(q){if(!q.isConnected){CHAMPS.delete(q);return}if(s||q.disabled)return;var r=q.getBoundingClientRect();if(r.width&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)s=q});
    if(s){e.preventDefault();e.stopPropagation();ouvrir(s,false)}
  },true);
  document.addEventListener('keydown',function(e){
    var t=e.target;
    if(pop&&!pop.el.isConnected)pop=null;
    if(pop&&e.key==='Escape'&&t===pop.inp){e.preventDefault();e.stopPropagation();fermer(true);return}
    if(pop&&pop.el.contains(t)){
      var p=pop;
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fermer(true);return}
      if(e.key==='Tab'){fermer(true);return}
      if(p.inp.type==='time'){
        if((e.key==='ArrowDown'||e.key==='ArrowUp')&&t.parentNode.classList.contains('jd-hr-l')){e.preventDefault();var n=e.key==='ArrowDown'?t.nextElementSibling:t.previousElementSibling;if(n)n.focus()}
        else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&t.parentNode.classList.contains('jd-hr-l')){e.preventDefault();var c=p.el.querySelector('[data-col="'+(e.key==='ArrowRight'?'m':'h')+'"]');var o=c&&(c.querySelector('.on')||c.querySelector('button'));if(o)o.focus()}
        return;
      }
      var pas={ArrowLeft:-1,ArrowRight:1,ArrowUp:p.inp.type==='month'?-3:-7,ArrowDown:p.inp.type==='month'?3:7}[e.key];
      if(pas||e.key==='PageUp'||e.key==='PageDown'){
        e.preventDefault();
        var f=lire(p.focus)||lire(auj());
        if(p.inp.type==='month'){var mm=f.a*12+f.m+(pas||(e.key==='PageUp'?-12:12));p.focus=Math.floor(mm/12)+'-'+z(mm%12+1);p.vue.a=Math.floor(mm/12)}
        else{var dd=new Date(Date.UTC(f.a,f.m,f.j));if(pas)dd.setUTCDate(dd.getUTCDate()+pas);else dd.setUTCMonth(dd.getUTCMonth()+(e.key==='PageUp'?-1:1));
          p.focus=dd.toISOString().slice(0,10);p.vue={a:dd.getUTCFullYear(),m:dd.getUTCMonth()}}
        rendre();focusJour();
      }
      return;
    }
    var i=pourChamp(t);
    if(i&&(e.key===' '||e.key==='F4'||(e.altKey&&(e.key==='ArrowDown'||e.key==='ArrowUp')))){e.preventDefault();ouvrir(i,true)}
  },true);
  window.addEventListener('scroll',function(e){if(pop&&!pop.el.contains(e.target))fermer()},true);
  window.addEventListener('resize',function(){fermer()});

  /* ── Tous les champs, même dessinés plus tard ── */
  var SEL='input[type=date],input[type=month],input[type=time]';
  function tout(r){if(r.matches&&r.matches(SEL))equiper(r);if(r.querySelectorAll)r.querySelectorAll(SEL).forEach(equiper)}
  function go(){tout(document);new MutationObserver(function(M){M.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)tout(n)})})}).observe(document.body,{childList:true,subtree:true})}
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
  window.jdCalendrier=equiper; window.jdCalendrierFermer=fermer;
})();

/* ═══ AUCUNE BULLE DU NAVIGATEUR ═══
   Un attribut title fait paraître la bulle native du navigateur ; la maison a les siennes
   (data-tip). Tout title posé sur un élément de l'app — même plus tard, par un rendu ou un
   script — devient un data-tip, et un élément sans texte garde son nom (aria-label). Un
   title changé ensuite (« Masquer le menu » → « Afficher le menu ») met la bulle à jour ;
   un data-tip écrit par le code n'est jamais remplacé. Un iframe garde le sien ; data-natif
   exclut un élément. */
(function(){
  var deTitre=new WeakSet(), nomDeTitre=new WeakSet();
  function bulle(e){
    if(!e||e.nodeType!==1||!e.hasAttribute('title')||e.tagName==='IFRAME'||e.hasAttribute('data-natif'))return;
    var t=e.getAttribute('title');e.removeAttribute('title');
    if(!t||!t.trim())return;
    if(!e.hasAttribute('data-tip')||deTitre.has(e)){e.setAttribute('data-tip',t);deTitre.add(e)}
    if((!e.hasAttribute('aria-label')||nomDeTitre.has(e))&&!(e.textContent||'').trim()){e.setAttribute('aria-label',t);nomDeTitre.add(e)}
  }
  function tout(r){bulle(r);if(r.querySelectorAll)r.querySelectorAll('[title]').forEach(bulle)}
  function go(){
    tout(document.body);
    new MutationObserver(function(M){M.forEach(function(m){
      if(m.type==='attributes')bulle(m.target);else m.addedNodes.forEach(function(n){if(n.nodeType===1)tout(n)});
    })}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['title']});
  }
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();
