
/* ═══ MINOTOR V2 — LE VERRE LIQUIDE ═══
   Deux filtres de refraction : les bords du verre deplacent ce qui passe
   dessous, le centre reste net. Chrome sait les poser sous un element ;
   ailleurs, le verre garde son simple flou. */
(function(){
  var R=document.documentElement;
  // Une carte de deplacement : rouge pour l'axe horizontal, vert pour le vertical,
  // gris neutre au centre, les bords poussent vers l'interieur.
  function carte(axe,bord){
    var x2=axe==='x'?'1':'0',y2=axe==='x'?'0':'1',c=function(v){return axe==='x'?'rgb('+v+',0,0)':'rgb(0,'+v+',0)'};
    var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">'
      +'<linearGradient id="g" x1="0" y1="0" x2="'+x2+'" y2="'+y2+'">'
      +'<stop offset="0" stop-color="'+c(255)+'"/><stop offset="'+bord+'" stop-color="'+c(128)+'"/>'
      +'<stop offset="'+(1-bord)+'" stop-color="'+c(128)+'"/><stop offset="1" stop-color="'+c(0)+'"/></linearGradient>'
      +'<rect width="100" height="100" fill="url(#g)"/></svg>';
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
  }
  function filtre(id,bx,by,force){
    return '<filter id="'+id+'" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
      +'<feImage href="'+carte('x',bx)+'" preserveAspectRatio="none" result="h"/>'
      +'<feImage href="'+carte('y',by)+'" preserveAspectRatio="none" result="v"/>'
      +'<feComposite in="h" in2="v" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="m"/>'
      +'<feDisplacementMap in="SourceGraphic" in2="m" scale="'+force+'" xChannelSelector="R" yChannelSelector="G"/>'
      +'</filter>';
  }
  var d=document.createElementNS('http://www.w3.org/2000/svg','svg');
  d.setAttribute('width','0');d.setAttribute('height','0');d.setAttribute('aria-hidden','true');
  d.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  // La barre est longue et fine : un bord etroit sur la longueur, large sur la hauteur.
  d.innerHTML='<defs>'+filtre('jd-verre',.04,.35,26)+filtre('jd-verre-f',.12,.08,34)+'</defs>';
  document.body.appendChild(d);
  // Chrome, un vrai pointeur, et pas en animations reduites.
  var chrome=!!(navigator.userAgentData&&navigator.userAgentData.brands&&navigator.userAgentData.brands.some(function(b){return /Chromium/.test(b.brand)}));
  var fin=!!(window.matchMedia&&matchMedia('(pointer:fine)').matches);
  function maj(){R.classList.toggle('v2-refr',chrome&&fin&&R.classList.contains('v2')&&!R.classList.contains('v2-calme'))}
  maj();
  new MutationObserver(maj).observe(R,{attributes:true,attributeFilter:['class']});
})();
