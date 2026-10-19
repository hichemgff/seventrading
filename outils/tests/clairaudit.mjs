// Le contrôle des contrastes du mode clair, partagé par clair.mjs et clairswing.mjs : chaque texte visible face au fond
// qu'on voit derrière lui, et les blocs restés noirs (hors de ce qui reste sombre exprès).
// ─── Le contrôle des contrastes : chaque texte visible face au fond qu'on voit derrière lui ───
export const AUDIT=()=>{
  const cv=document.createElement('canvas').getContext('2d');
  function rgba(s){if(!s||s==='transparent')return [0,0,0,0];
    let m=s.match(/^rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);return [v[0],v[1],v[2],v.length>3?v[3]:1]}
    m=s.match(/^color\(srgb ([^)]+)\)/);if(m){const v=m[1].split(/[\s\/]+/).filter(Boolean).map(parseFloat);return [v[0]*255,v[1]*255,v[2]*255,v.length>3?v[3]:1]}
    cv.fillStyle='#000';cv.fillStyle=s;const f=cv.fillStyle;if(f.startsWith('#'))return [parseInt(f.slice(1,3),16),parseInt(f.slice(3,5),16),parseInt(f.slice(5,7),16),1];
    m=f.match(/^rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);return [v[0],v[1],v[2],v.length>3?v[3]:1]}return [0,0,0,0]}
  const lin=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)},L=c=>.2126*lin(c[0])+.7152*lin(c[1])+.0722*lin(c[2]);
  const ctr=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const over=(t,b)=>{const a=t[3];return [t[0]*a+b[0]*(1-a),t[1]*a+b[1]*(1-a),t[2]*a+b[2]*(1-a),1]};
  const nom=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;if(e.classList.length)s+='.'+[...e.classList].slice(0,3).join('.');return s};
  const chemin=e=>{const r=[];for(let x=e;x&&x!==document.body&&r.length<4;x=x.parentElement)r.unshift(nom(x));return r.join(' > ')};
  const fondDe=e=>{const pile=[];for(let x=e;x;x=x.parentElement){const b=rgba(getComputedStyle(x).backgroundColor);if(b[3]>0)pile.push(b);if(b[3]>=.99)break}
    let f=[242,242,247,1];for(let i=pile.length-1;i>=0;i--)f=over(pile[i],f);return f};
  // Hors du contrôle : ce qui reste sombre exprès (la carte du Nasdaq 100 du Mode Trading comprise : le dessin de TradingView ;
  // les certificats de la vitrine, comme la fenêtre du certificat : leur fond est un dégradé, que ce contrôle ne lit pas),
  // ce qui est caché, et ce qui est éteint (un jour à venir, un bouton inactif :
  // les règles de contraste du WCAG ne visent pas un contrôle inactif).
  const HORS='#md,.vt-cf2,#vc-ov,.a2-ce:not(.plus),#sf-story,#wow-cine,#mt-cine,.mt-carte:not(.mt-carte-att),[aria-hidden="true"],svg,canvas,.cpb-doc,#cpb-print,script,style,noscript,.dc2-l.vide,[disabled],[aria-disabled="true"],.futur';
  const out={texte:[],sombre:[]},vus=new Set(),tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=tw.nextNode())){
    if(!n.nodeValue.trim())continue;const e=n.parentElement;if(!e||vus.has(e))continue;vus.add(e);if(e.closest(HORS))continue;
    const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const c=getComputedStyle(e);if(c.visibility==='hidden')continue;
    let op=1;for(let x=e;x;x=x.parentElement){op*=+getComputedStyle(x).opacity;if(op<.05)break}if(op<.5)continue;
    if(c.webkitTextFillColor&&rgba(c.webkitTextFillColor)[3]===0)continue;
    const t=rgba(c.color);if(t[3]===0)continue;const f=fondDe(e),k=ctr(over(t,f),f);
    const lim=parseFloat(c.fontSize)>=18||(parseFloat(c.fontSize)>=14&&+c.fontWeight>=600)?3:4.5;
    if(k<lim*.66)out.texte.push(k.toFixed(2)+' « '+n.nodeValue.trim().slice(0,30)+' » '+c.color+' · '+chemin(e));
  }
  for(const e of document.querySelectorAll('body *')){
    if(e.closest('#md,.vt-cf2,#vc-ov,.a2-ce:not(.plus),#sf-story,#wow-cine,#mt-cine,.mt-carte:not(.mt-carte-att),canvas,img,video,svg,.cpb-doc,iframe'))continue;
    // La tuile d'un logo de prop firm reste sombre en clair, comme une icône d'app (clair.css ; logoclair.mjs).
    if(e.matches(':is(.jd-flogo,.cpf-logo,.cpf-plat,.cpt-lg,.v7-firme,.cy2-f-lg,.vt-cp-lg):has(>img),.obj-c-logo:has(img)'))continue;
    // Une sélection hors d'une piste (une tuile, une pastille, une date) prend en clair le libellé d'Apple en plein, le texte
    // en blanc, comme la date choisie du Calendrier d'iOS (clair.css, « La deuxième passe »).
    if(e.matches('.sj-ov .sj-j[aria-checked=true],.swf-ti.on,.swf-c.on,:is(#sw,.swd) .sw-fo.on,:is(#sw,.swd) .sw-pr.on,#eq .eq-cr-d.on,.eq-avv-br i.on,#soc-host .cc-j.on,:is(#kal,#kal-home) .kal-j.auj .kal-j-n,#dsc .dsc-mj.auj b'))continue;
    const r=e.getBoundingClientRect();if(r.width*r.height<1800||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
    const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none')continue;const b=rgba(c.backgroundColor);
    if(b[3]>.5&&L(b)<.05)out.sombre.push(chemin(e)+' '+c.backgroundColor);
  }
  return out;
};

