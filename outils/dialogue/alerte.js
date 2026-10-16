/* ─── Les messages de l'app, dans une fenêtre de la maison ───
   Plus aucune boîte grise du navigateur : window.alert passe par jdAlerte,
   une plaque de verre (icône, titre, texte, « Compris »). Les messages
   arrivent dans une file : s'il en vient deux, le second attend le premier.
   Le ton se lit dans le message : « ✓ » = c'est fait, « ⚠ » ou un mot
   d'échec = un souci, le reste = une information. Un premier paragraphe
   court devient le titre. jdAlerte({titre,texte,type,liste,ok}) pour le
   dire soi-même ; la promesse se résout à la fermeture.
   Même plaque pour confirm et prompt, qui ne peuvent pas être remplacés
   tels quels (ils bloquent) : jdConfirmer → true/false, jdDemander →
   texte ou null, à attendre avec await. */
var JDA={file:[],el:null,kd:null};
var JDA_ICO={
  ok:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
  err:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L2.8 19.5h18.4z"/><path d="M12 10v4.2"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
  q:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
  info:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/></svg>'
};
function jdaEsc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
/* Un message brut (celui d'un alert) → titre, texte, ton. */
function jdaLire(m){
  var s=String(m==null?'':m).replace(/\r/g,'').trim(), type='info';
  if(/^✓/.test(s)){type='ok';s=s.replace(/^✓\s*/,'')}
  else if(/^⚠/.test(s)){type='err';s=s.replace(/^⚠️?\s*/,'')}
  else if(/impossible|illisible|n[’']a pas pu|erreur|échou|refus|introuvable|dépasse|seules? |manquant/i.test(s))type='err';
  var par=s.split(/\n\s*\n/), titre='';
  if(par.length>1&&par[0].length<=80&&par[0].indexOf('\n')<0){titre=par.shift()}
  if(!titre)titre=type==='ok'?'C’est fait':type==='err'?'Un souci':'Pour info';
  return {titre:titre,texte:par.join('\n\n'),type:type};
}
function jdaTexteHTML(t){
  return String(t||'').split(/\n\s*\n/).filter(function(p){return p.trim()}).map(function(p){
    return '<p>'+jdaEsc(p.trim()).replace(/\n/g,'<br/>')+'</p>'}).join('');
}
function jdAlerte(o){
  if(typeof o!=='object'||o===null)o=jdaLire(o);
  return jdaFile(Object.assign({mode:'alerte'},o));
}
/* Une confirmation : promesse de true (bouton d'action) ou false (Annuler,
   Échap, clic à côté). Un message brut se lit comme pour jdAlerte ; un verbe
   qui détruit (supprimer, effacer, vider, retirer, cramé…) met le bouton en rouge. */
function jdConfirmer(o){
  if(typeof o!=='object'||o===null){
    const L=jdaLire(o);
    const dg=/supprim|effac|vider|retir|cram|définiti|irréversible|perdu/i.test(String(o));
    o={titre:L.titre==='Pour info'||L.titre==='Un souci'?'Confirmer':L.titre,texte:L.texte,danger:dg};
  }
  return jdaFile(Object.assign({mode:'confirmer'},o));
}
/* Une question avec un champ : promesse du texte saisi, ou null si on annule.
   {titre, texte, valeur, ph (exemple), ok, annuler, long (zone de texte),
   requis (pas de validation à vide), type ('text' ou 'number'), etiquette
   (libellé au-dessus du champ), danger}. */
function jdDemander(o){
  if(typeof o!=='object'||o===null)o={titre:String(o||'')};
  return jdaFile(Object.assign({mode:'demander'},o));
}
function jdaFile(o){
  return new Promise(function(res){
    JDA.file.push({o:o,res:res});
    if(!JDA.el)jdaSuivant();
  });
}
function jdaSuivant(){
  var x=JDA.file.shift();
  if(!x){JDA.el=null;return}
  var o=x.o, mode=o.mode||'alerte';
  var t=o.danger?'err':o.type==='ok'?'ok':o.type==='err'?'err':mode==='alerte'?'info':'q';
  var champ='';
  if(mode==='demander'){
    champ=(o.etiquette?'<span class="jda-e">'+jdaEsc(o.etiquette)+'</span>':'')+(o.long
      ?'<textarea class="jda-in" rows="3" maxlength="'+(o.max||500)+'" placeholder="'+jdaEsc(o.ph||'')+'">'+jdaEsc(o.valeur||'')+'</textarea>'
      :'<input class="jda-in" type="'+(o.type==='number'?'text" inputmode="decimal':'text')+'" maxlength="'+(o.max||200)+'" placeholder="'+jdaEsc(o.ph||'')+'" value="'+jdaEsc(o.valeur||'')+'" autocomplete="off" spellcheck="false">');
    champ='<label class="jda-c">'+champ+'</label>';
  }
  var ov=document.createElement('div');
  ov.className='jda-ov '+t+' '+mode;ov.setAttribute('data-casse','non');
  ov.innerHTML='<div class="jda" role="'+(mode==='alerte'?'alertdialog':'dialog')+'" aria-modal="true" aria-labelledby="jda-t" aria-describedby="jda-x">'
    +'<span class="jda-i" aria-hidden="true">'+JDA_ICO[t]+'</span>'
    +'<b class="jda-t" id="jda-t">'+jdaEsc(o.titre||'')+'</b>'
    +'<div class="jda-x" id="jda-x">'+jdaTexteHTML(o.texte)
      +(o.liste&&o.liste.length?'<ul class="jda-l">'+o.liste.map(function(l){
        return typeof l==='object'?'<li><b>'+jdaEsc(l.nom)+'</b><em>'+jdaEsc(l.raison||'')+'</em></li>':'<li>'+jdaEsc(l)+'</li>'}).join('')+'</ul>':'')
      +(o.apres?jdaTexteHTML(o.apres):'')
    +'</div>'
    +champ
    +'<div class="jda-b">'
      +(mode==='alerte'?'':'<button type="button" class="jda-non">'+jdaEsc(o.annuler||'Annuler')+'</button>')
      +'<button type="button" class="jda-ok'+(o.danger?' rouge':'')+'">'+jdaEsc(o.ok||(mode==='alerte'?'Compris':'Confirmer'))+'</button>'
    +'</div></div>';
  document.body.appendChild(ov);
  JDA.el=ov;
  // Deux boutons dont un libellé ne tient pas dans sa moitié (« Refaire mon équation ») : l'un sous l'autre, l'action en haut,
  // comme une alerte d'iOS — le texte ne déborde jamais du bouton.
  var bb=ov.querySelector('.jda-b');
  if(bb&&bb.children.length>1&&[].some.call(bb.children,function(b){return b.scrollWidth>b.clientWidth+1}))bb.classList.add('empile');
  var prec=document.activeElement, fait=false, inp=ov.querySelector('.jda-in');
  function fin(oui){
    if(fait)return;fait=true;
    document.removeEventListener('keydown',kd,true);
    ov.classList.add('sort');
    var v=mode==='alerte'?undefined:mode==='confirmer'?!!oui:(oui?inp.value.trim():null);
    setTimeout(function(){ov.remove();try{prec&&prec.focus&&prec.focus({preventScroll:true})}catch(_){}x.res(v);jdaSuivant()},160);
  }
  function valider(){
    if(mode==='demander'&&o.requis&&!inp.value.trim()){inp.classList.add('vide');inp.focus();return}
    fin(true);
  }
  function kd(e){
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();fin(false)}
    else if(e.key==='Enter'&&!(e.target&&e.target.tagName==='TEXTAREA'&&!(e.metaKey||e.ctrlKey))){
      // Entrée sur « Annuler » annule ; ailleurs, elle valide.
      e.preventDefault();e.stopPropagation();
      if(e.target&&e.target.classList&&e.target.classList.contains('jda-non'))fin(false);else valider();
    }
    else if(e.key==='Tab'){
      // Le focus tourne dans la fenêtre.
      var f=[].slice.call(ov.querySelectorAll('.jda-in,.jda-non,.jda-ok'));
      var k=f.indexOf(document.activeElement);
      e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus();
    }
    else e.stopPropagation();
  }
  document.addEventListener('keydown',kd,true);
  ov.addEventListener('mousedown',function(e){if(e.target===ov)fin(false)});
  ov.querySelector('.jda-ok').addEventListener('click',valider);
  var non=ov.querySelector('.jda-non');if(non)non.addEventListener('click',function(){fin(false)});
  if(inp)inp.addEventListener('input',function(){inp.classList.remove('vide')});
  setTimeout(function(){
    var f=inp||(o.danger&&non)||ov.querySelector('.jda-ok');
    if(f){f.focus({preventScroll:true});if(inp&&inp.select&&o.valeur)inp.select()}
  },30);
}
window.jdAlerte=jdAlerte;window.jdConfirmer=jdConfirmer;window.jdDemander=jdDemander;
window.alert=function(m){jdAlerte(m)};
