/* ═══ MINOTOR — LES LISTES DE CHOIX MAISON ═══
   Aucun menu déroulant du navigateur : chaque <select> garde sa place, sa valeur
   et ses événements (le code de l'application n'en sait rien), mais il prend
   l'habit de la maison et c'est notre liste qui s'ouvre — à la souris, au doigt
   et au clavier. Même chose pour les champs à suggestions (<input list>), dont la
   liste native est remplacée par la nôtre. Une liste de prop firms (data-jd-firme,
   ou la datalist « propfirm-list ») montre le logo de chaque firme.
   Un <select data-natif> est laissé tel quel. */
(function(){
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function logoURL(t){try{return typeof jdFirmeLogo==='function'?jdFirmeLogo(t):''}catch(e){return ''}}
  function logoHTML(t){var L=logoURL(t);return L?'<span class="jd-flogo"><img src="'+esc(L)+'" alt=""></span>':'<span class="jd-flogo vide"></span>'}
  var SELS=new Set(), pop=null;

  /* ── Le <select> à l'habit de la maison ── */
  function maj(sel){
    if(!sel.hasAttribute('data-jd-firme'))return;
    var o=sel.options[sel.selectedIndex], L=o&&o.value?logoURL(o.text):'';
    sel.classList.toggle('jd-sel-logo',!!L);
    if(L)sel.style.setProperty('--jd-logo','url("'+L.replace(/"/g,'%22')+'")');else sel.style.removeProperty('--jd-logo');
  }
  function equiper(sel){
    if(!sel||sel._jdSel||sel.multiple||sel.size>1||sel.hasAttribute('data-natif'))return;
    sel._jdSel=1; sel.classList.add('jd-sel'); sel.setAttribute('aria-haspopup','listbox'); SELS.add(sel);
    // Une valeur posée par le code (el.value = …) met aussi le logo à jour.
    ['value','selectedIndex'].forEach(function(p){
      var d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,p);
      try{Object.defineProperty(sel,p,{configurable:true,get:function(){return d.get.call(this)},set:function(v){d.set.call(this,v);maj(sel)}})}catch(e){}
    });
    sel.addEventListener('change',function(){maj(sel)});
    if(sel.hasAttribute('data-jd-firme'))new MutationObserver(function(){maj(sel)}).observe(sel,{childList:true,subtree:true});
    maj(sel);
  }
  function choisir(sel,i){
    if(i<0||i===sel.selectedIndex||!sel.options[i]||sel.options[i].disabled)return;
    sel.selectedIndex=i;
    sel.dispatchEvent(new Event('input',{bubbles:true}));
    sel.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function voisin(sel,pas){
    var i=sel.selectedIndex;
    for(var k=0;k<sel.options.length;k++){i+=pas;if(i<0||i>=sel.options.length)return -1;if(!sel.options[i].disabled)return i}
    return -1;
  }

  /* ── La liste ── */
  function fermer(rendre){
    if(!pop)return; var p=pop; pop=null; p.el.remove();
    if(rendre&&p.cible&&p.cible.isConnected)try{p.cible.focus({preventScroll:true})}catch(e){}
  }
  function placer(el,cible){
    var r=cible.getBoundingClientRect();
    el.style.minWidth=Math.max(180,r.width)+'px';
    var h=Math.min(el.scrollHeight,320), bas=innerHeight-r.bottom-8;
    el.style.left=Math.max(8,Math.min(innerWidth-el.offsetWidth-8,r.left))+'px';
    el.style.top=(bas>=h||bas>r.top?r.bottom+6:Math.max(8,r.top-h-6))+'px';
  }
  function ouvrirSelect(sel){
    if(sel.disabled)return;
    fermer();
    var firme=sel.hasAttribute('data-jd-firme');
    var el=document.createElement('div'); el.className='jd-cf-pop'; el.setAttribute('role','listbox'); el.setAttribute('data-casse','non');
    el.innerHTML=[].map.call(sel.options,function(o,i){
      var on=i===sel.selectedIndex;
      return '<button type="button" role="option" data-i="'+i+'" aria-selected="'+on+'"'+(on?' class="on"':'')+(o.disabled?' disabled':'')+'>'
        +(firme?logoHTML(o.value?o.text:''):'')+'<span>'+esc(o.text||'—')+'</span>'+(on?'<i aria-hidden="true">✓</i>':'')+'</button>';
    }).join('');
    document.body.appendChild(el); placer(el,sel);
    pop={el:el,cible:sel,type:'sel'};
    el.addEventListener('mousedown',function(e){e.preventDefault()});
    el.addEventListener('click',function(e){
      var b=e.target.closest('button[data-i]'); if(!b||b.disabled)return;
      fermer(true); choisir(sel,+b.dataset.i);
    });
    var on=el.querySelector('.on')||el.querySelector('button:not([disabled])');
    if(on){on.focus({preventScroll:true});on.scrollIntoView({block:'nearest'})}
  }

  /* ── Les champs à suggestions ── */
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
  function equiperListe(inp){
    if(!inp||inp._jdListe)return;
    var id=inp.getAttribute('list'); if(!id)return;
    inp._jdListe=1; inp.dataset.jdListe=id; inp.removeAttribute('list'); inp.setAttribute('autocomplete','off');
    inp.setAttribute('aria-autocomplete','list'); inp.classList.add('jd-liste');
    inp.addEventListener('focus',function(){ouvrirListe(inp,true)});
    inp.addEventListener('input',function(){ouvrirListe(inp,false)});
    inp.addEventListener('blur',function(){if(pop&&pop.cible===inp)fermer()});
  }
  function ouvrirListe(inp,tout){
    var dl=document.getElementById(inp.dataset.jdListe);
    var vals=dl?[].map.call(dl.options,function(o){return o.value}).filter(Boolean):[];
    var q=norm(inp.value).trim();
    var L=tout||!q?vals:vals.filter(function(v){return norm(v).indexOf(q)>=0});
    if(!L.length||(L.length===1&&norm(L[0])===q)){if(pop&&pop.cible===inp)fermer();return}
    var firme=inp.dataset.jdListe==='propfirm-list'||(dl&&dl.hasAttribute('data-jd-firme'));
    if(!pop||pop.cible!==inp){
      fermer();
      var el=document.createElement('div'); el.className='jd-cf-pop'; el.setAttribute('role','listbox'); el.setAttribute('data-casse','non');
      document.body.appendChild(el);
      pop={el:el,cible:inp,type:'liste',act:-1};
      el.addEventListener('mousedown',function(e){
        e.preventDefault();   // le champ garde le focus
        var b=e.target.closest('button[data-v]'); if(b)prendre(inp,b.dataset.v);
      });
    }
    pop.act=-1;
    pop.el.innerHTML=L.map(function(v){
      return '<button type="button" role="option" tabindex="-1" data-v="'+esc(v)+'"'+(norm(v)===q?' class="on"':'')+'>'+(firme?logoHTML(v):'')+'<span>'+esc(v)+'</span></button>';
    }).join('');
    placer(pop.el,inp);
  }
  function prendre(inp,v){
    fermer();
    if(inp.value!==v){inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}))}
    // Le blur fait partir le « change » du navigateur, une seule fois, comme avant.
    inp.blur();
  }

  /* ── Les gestes ── */
  // Souris : le menu natif s'ouvre au mousedown ; on l'en empêche.
  document.addEventListener('mousedown',function(e){
    if(pop&&!pop.el.contains(e.target)&&e.target!==pop.cible)fermer();
    var s=e.target.closest&&e.target.closest('select.jd-sel');
    if(s&&e.button===0){e.preventDefault();if(pop&&pop.cible===s)fermer();else{try{s.focus({preventScroll:true})}catch(_){}ouvrirSelect(s)}}
  },true);
  // Au doigt, le select ne reçoit pas le geste (pointer-events:none en CSS) :
  // on retrouve celui qui est sous le doigt.
  document.addEventListener('click',function(e){
    if(!matchMedia('(pointer:coarse)').matches||(pop&&pop.el.contains(e.target)))return;
    var x=e.clientX,y=e.clientY,s=null;
    SELS.forEach(function(q){if(!q.isConnected){SELS.delete(q);return}if(s||q.disabled)return;var r=q.getBoundingClientRect();if(r.width&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)s=q});
    if(s){e.preventDefault();e.stopPropagation();ouvrirSelect(s)}
  },true);
  document.addEventListener('keydown',function(e){
    var t=e.target;
    if(pop&&pop.type==='sel'&&pop.el.contains(t)){
      var B=[].slice.call(pop.el.querySelectorAll('button:not([disabled])')), i=B.indexOf(t);
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fermer(true)}
      else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var n=B[Math.max(0,Math.min(B.length-1,i+(e.key==='ArrowDown'?1:-1)))];if(n)n.focus()}
      else if(e.key==='Home'||e.key==='End'){e.preventDefault();var m=e.key==='Home'?B[0]:B[B.length-1];if(m)m.focus()}
      else if(e.key==='Tab'){fermer(true)}
      return;
    }
    if(t&&t.classList&&t.classList.contains('jd-sel')){
      if(e.key===' '||e.key==='Enter'||e.key==='F4'||(e.altKey&&(e.key==='ArrowDown'||e.key==='ArrowUp'))){e.preventDefault();ouvrirSelect(t)}
      else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();choisir(t,voisin(t,e.key==='ArrowDown'?1:-1))}
      return;
    }
    if(t&&t._jdListe&&pop&&pop.cible===t){
      var C=[].slice.call(pop.el.querySelectorAll('button'));
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();pop.act=(pop.act+(e.key==='ArrowDown'?1:-1)+C.length)%C.length;
        C.forEach(function(b,k){b.classList.toggle('act',k===pop.act)});if(C[pop.act])C[pop.act].scrollIntoView({block:'nearest'})}
      else if(e.key==='Enter'&&pop.act>=0&&C[pop.act]){e.preventDefault();prendre(t,C[pop.act].dataset.v)}
      else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fermer()}
    }
  },true);
  window.addEventListener('scroll',function(e){if(pop&&!pop.el.contains(e.target))fermer()},true);
  window.addEventListener('resize',function(){fermer()});

  /* ── Tous les menus, même ceux dessinés plus tard ── */
  function tout(r){
    if(r.matches){if(r.matches('select'))equiper(r);else if(r.matches('input[list]'))equiperListe(r)}
    if(r.querySelectorAll){r.querySelectorAll('select').forEach(equiper);r.querySelectorAll('input[list]').forEach(equiperListe)}
  }
  function go(){
    tout(document);
    new MutationObserver(function(M){M.forEach(function(m){
      if(m.type==='attributes'){if(m.target.matches&&m.target.matches('input[list]'))equiperListe(m.target);return}
      m.addedNodes.forEach(function(n){if(n.nodeType===1)tout(n)});
    })}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['list']});
  }
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
  window.jdChoix=equiper; window.jdChoixFirme=equiper; window.jdChoixFermer=fermer;
})();
