// Des séances fabriquées pour « Le marché » des Statistiques (marche.mjs) : la forme exacte de api/serie.js (?h=1 : toutes
// les séances, une par jour de bourse ; ?hh=1 : les bougies d'une heure des deux dernières années), des cours inventés mais
// réguliers (une marche au hasard, graine fixe : les mêmes séances à chaque essai), sans réseau. Les vraies séances sont
// lues en production ; le moteur a été comparé à un calcul à part sur les relevés réels pendant sa mise au point.
//   fabSerie(sym)  → la réponse de /api/serie?s=sym&h=1
//   fabHeures(sym) → la réponse de /api/serie?s=sym&hh=1 (le Nasdaq 100 seulement)
//   fabFutur(sym)  → la réponse de /api/serie?s=sym&hh=1 pour un future (NQ=F, ES=F… : 23 bougies par jour, de 18:00 la veille
//                    à 17:00 à New York, sur l'heure ; la nuit calme, Londres, le chiffre de 8 h 30 et l'ouverture plus vifs)
export const MARCHE_FIN='2026-10-23';      // la dernière séance (un vendredi)
const DEF={
  '^NDX':{d0:'1999-01-04',p0:1800,mu:.00045,sig:.016,jours:'ouvres',nom:'NASDAQ-100',type:'INDEX',tz:'America/New_York'},
  '^GSPC':{d0:'1996-01-02',p0:600,mu:.0003,sig:.011,jours:'ouvres',nom:'S&P 500',type:'INDEX',tz:'America/New_York'},
  '^DJI':{d0:'1996-01-02',p0:5000,mu:.00028,sig:.010,jours:'ouvres',nom:'Dow Jones Industrial Average',type:'INDEX',tz:'America/New_York'},
  '^RUT':{d0:'1996-01-02',p0:300,mu:.00025,sig:.014,jours:'ouvres',nom:'Russell 2000',type:'INDEX',tz:'America/New_York'},
  'GC=F':{d0:'2000-08-30',p0:270,mu:.0003,sig:.010,jours:'ouvres',nom:'Gold',type:'FUTURE',tz:'America/New_York'},
  'CL=F':{d0:'2000-08-23',p0:32,mu:.0001,sig:.022,jours:'ouvres',nom:'Crude Oil',type:'FUTURE',tz:'America/New_York'},
  '^GDAXI':{d0:'1996-01-02',p0:2300,mu:.0003,sig:.013,jours:'ouvres',nom:'DAX PERFORMANCE-INDEX',type:'INDEX',tz:'Europe/Berlin'},
  '^FCHI':{d0:'1996-01-02',p0:1900,mu:.0002,sig:.013,jours:'ouvres',nom:'CAC 40',type:'INDEX',tz:'Europe/Paris'},
  'BTC-USD':{d0:'2014-09-17',p0:450,mu:.0012,sig:.035,jours:'tous',nom:'Bitcoin USD',type:'CRYPTOCURRENCY',tz:'UTC'},
  '6E=F':{d0:'2000-01-03',p0:1.01,mu:.00002,sig:.006,jours:'ouvres',nom:'Euro FX',type:'FUTURE',tz:'America/New_York'}};
// Un hasard à graine fixe (Park et Miller) et une loi normale (Box-Muller).
function hasard(g){let s=g%2147483647;if(s<=0)s+=2147483646;const u=()=>{s=s*16807%2147483647;return (s-1)/2147483646};
  return {u,n:()=>{let a=0,b=0;while(a===0)a=u();while(b===0)b=u();return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b)}}}
const graine=s=>[...s].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7);
const rond=(v,p)=>Math.round(v*(p<10?1e4:100))/(p<10?1e4:100);
// Un léger caractère par mois (septembre plus faible, novembre et décembre plus forts) : la carte des mois a de quoi dire.
const SAISON=[.0004,.0002,0,.0003,0,-.0001,.0003,-.0002,-.0009,.0001,.0007,.0005];
export function fabSerie(sym){
  const D=DEF[sym];if(!D)return null;
  const H=hasard(graine(sym)),j0=Date.parse(D.d0+'T12:00:00Z')/864e5,jf=Date.parse(MARCHE_FIN+'T12:00:00Z')/864e5;
  const j=[],o=[],h=[],l=[],c=[];let pc=D.p0;
  for(let k=0;j0+k<=jf;k++){
    const d=new Date((j0+k)*864e5),w=d.getUTCDay();
    if(D.jours==='ouvres'&&(w===0||w===6))continue;
    const r=D.mu+SAISON[d.getUTCMonth()]+D.sig*H.n()*(H.u()<.04?2.4:1);
    const op=pc*(1+D.sig*.25*H.n()), cl=pc*(1+r);
    const hi=Math.max(op,cl)*(1+Math.abs(H.n())*D.sig*.35), lo=Math.min(op,cl)*(1-Math.abs(H.n())*D.sig*.35);
    j.push(k);o.push(rond(op,pc));h.push(rond(hi,pc));l.push(rond(lo,pc));c.push(rond(cl,pc));pc=c[c.length-1];
  }
  return {t:Date.parse(MARCHE_FIN+'T22:00:00Z'),hist:1,s:sym,nom:D.nom,devise:'USD',type:D.type,tz:D.tz,ancre:'seance',p:c[c.length-1],
    maj:Date.parse(MARCHE_FIN+'T21:00:00Z'),d0:D.d0,j,o,h,l,c};
}
// Les bougies d'une heure : sept par séance de Wall Street (9:30 → 16:00 à New York, l'heure d'été suivie), les deux
// dernières années.
export function fabHeures(sym){
  if(sym!=='^NDX')return null;
  const H=hasard(graine(sym+'h')),fin=Date.parse(MARCHE_FIN+'T12:00:00Z'),deb=fin-730*864e5,b=[];let px=20000;
  const ny=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',hourCycle:'h23'});
  for(let t=deb;t<=fin;t+=864e5){
    const d=new Date(t),w=d.getUTCDay();if(w===0||w===6)continue;
    const iso=d.toISOString().slice(0,10),h13=Date.parse(iso+'T13:30:00Z'),ete=+ny.format(new Date(h13))===9;
    const t0=ete?h13:h13+3600e3;
    // La nuit fait un écart d'ouverture (un gap) : l'ouverture de la séance n'est pas la clôture de la veille.
    px=px*(1+.004*H.n());
    for(let k=0;k<7;k++){
      const s=k===0?.006:k===6?.004:.0025,op=px,cl=px*(1+s*H.n());
      const hi=Math.max(op,cl)*(1+Math.abs(H.n())*s*.5),lo=Math.min(op,cl)*(1-Math.abs(H.n())*s*.5);
      b.push([(t0+k*3600e3)/1e3,rond(op,99),rond(hi,99),rond(lo,99),rond(cl,99)]);px=cl;
    }
  }
  return {t:fin,hh:1,s:sym,tz:'America/New_York',ancre:'seance',b};
}
export const MARCHE_SYMS=Object.keys(DEF);

// Le future (NQ=F, ES=F, YM=F, RTY=F, CL=F, GC=F) : une journée de 18:00 (la veille) à 17:00 à New York, 23 bougies sur l'heure,
// l'heure d'été de New York suivie ; plus vive à Londres (3 h), au chiffre de 8 h 30 (la bougie de 8 h), à l'ouverture.
const VIF={18:.0010,19:.0010,20:.0010,21:.0009,22:.0009,23:.0009,0:.0010,1:.0010,2:.0012,3:.0020,4:.0018,5:.0014,6:.0012,7:.0014,
  8:.0040,9:.0034,10:.0030,11:.0022,12:.0016,13:.0016,14:.0018,15:.0024,16:.0012};
export function fabFutur(sym){
  if(!/=F$/.test(sym))return null;
  const H=hasard(graine(sym+'f')),fin=Date.parse(MARCHE_FIN+'T12:00:00Z'),deb=fin-730*864e5,b=[];let px=sym==='CL=F'?70:sym==='GC=F'?2400:20000;
  const ny=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',hourCycle:'h23'});
  for(let t=deb;t<=fin;t+=864e5){
    const d=new Date(t),w=d.getUTCDay();if(w===0||w===6)continue;
    const iso=d.toISOString().slice(0,10),h13=Date.parse(iso+'T13:30:00Z'),ete=+ny.format(new Date(h13))===9;
    // 18:00 à New York la veille = 22:00 UTC (été) ou 23:00 UTC (hiver).
    const t0=Date.parse(iso+'T00:00:00Z')-(ete?2:1)*3600e3;
    for(let k=0;k<23;k++){
      const hNy=(18+k)%24,s=VIF[hNy],op=px,cl=px*(1+s*H.n());
      const hi=Math.max(op,cl)*(1+Math.abs(H.n())*s*.5),lo=Math.min(op,cl)*(1-Math.abs(H.n())*s*.5);
      b.push([(t0+k*3600e3)/1e3,rond(op,99),rond(hi,99),rond(lo,99),rond(cl,99)]);px=cl;
    }
  }
  return {t:fin,hh:1,s:sym,tz:'America/New_York',ancre:'cme',b};
}
