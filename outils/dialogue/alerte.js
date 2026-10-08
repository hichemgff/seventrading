/* ─── Les messages de l'app, dans une fenêtre de la maison ───
   Plus aucune boîte grise du navigateur : window.alert passe par jdAlerte,
   une plaque de verre (icône, titre, texte, « Compris »). Les messages
   arrivent dans une file : s'il en vient deux, le second attend le premier.
   Le ton se lit dans le message : « ✓ » = c'est fait, « ⚠ » ou un mot
   d'échec = un souci, le reste = une information. Un premier paragraphe
   court devient le titre. jdAlerte({titre,texte,type,liste,ok}) pour le
   dire soi-même ; la promesse se résout à la fermeture. */
var JDA={file:[],el:null,kd:null};
var JDA_ICO={
  ok:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
  err:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L2.8 19.5h18.4z"/><path d="M12 10v4.2"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></svg>',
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
  return new Promise(function(res){
    JDA.file.push({o:o,res:res});
    if(!JDA.el)jdaSuivant();
  });
}
function jdaSuivant(){
  var x=JDA.file.shift();
  if(!x){JDA.el=null;return}
  var o=x.o, t=o.type==='ok'?'ok':o.type==='err'?'err':'info';
  var ov=document.createElement('div');
  ov.className='jda-ov '+t;ov.setAttribute('data-casse','non');
  ov.innerHTML='<div class="jda" role="alertdialog" aria-modal="true" aria-labelledby="jda-t" aria-describedby="jda-x">'
    +'<span class="jda-i" aria-hidden="true">'+JDA_ICO[t]+'</span>'
    +'<b class="jda-t" id="jda-t">'+jdaEsc(o.titre||'')+'</b>'
    +'<div class="jda-x" id="jda-x">'+jdaTexteHTML(o.texte)
      +(o.liste&&o.liste.length?'<ul class="jda-l">'+o.liste.map(function(l){
        return typeof l==='object'?'<li><b>'+jdaEsc(l.nom)+'</b><em>'+jdaEsc(l.raison||'')+'</em></li>':'<li>'+jdaEsc(l)+'</li>'}).join('')+'</ul>':'')
      +(o.apres?jdaTexteHTML(o.apres):'')
    +'</div>'
    +'<button type="button" class="jda-ok">'+jdaEsc(o.ok||'Compris')+'</button></div>';
  document.body.appendChild(ov);
  JDA.el=ov;
  var prec=document.activeElement;
  function fin(){
    document.removeEventListener('keydown',kd,true);
    ov.classList.add('sort');
    setTimeout(function(){ov.remove();try{prec&&prec.focus&&prec.focus({preventScroll:true})}catch(_){}x.res();jdaSuivant()},160);
  }
  function kd(e){
    if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();e.stopPropagation();fin()}
    else if(e.key==='Tab'){e.preventDefault();ov.querySelector('.jda-ok').focus()}
  }
  document.addEventListener('keydown',kd,true);
  ov.addEventListener('mousedown',function(e){if(e.target===ov)fin()});
  ov.querySelector('.jda-ok').addEventListener('click',fin);
  setTimeout(function(){var b=ov.querySelector('.jda-ok');if(b)b.focus({preventScroll:true})},30);
}
window.jdAlerte=jdAlerte;
window.alert=function(m){jdAlerte(m)};
