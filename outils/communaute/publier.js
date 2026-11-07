/* ══════════════════════════════════════════════════════════════════════
   LA COMMUNAUTÉ — CE QU'ON PUBLIE (outils/communaute/publier.js)
   Demande de l'utilisateur, 18 octobre 2026 (« inspire-toi d'Instagram, principalement ») :
     · le Fil compartimenté : Séances, Payouts (et challenges validés), Analyses (macro, micro) ;
     · partager en un ou deux clics : sa séance, son graphique — relié à son compte : les vraies bougies et
       ses trades, pas une capture —, un payout ou un challenge validé (le certificat se dessine tout seul),
       une annonce économique ou une news ;
     · plusieurs images par publication (un carrousel), le graphique qu'on agrandit ;
     · noter la séance d'un autre (une à cinq étoiles), la liker, la commenter, la repartager ;
     · les payouts certifiés : seuls ceux dont le certificat de la prop firm est rangé dans le coffre-fort
       comptent dans la Communauté (classement, pouls, profils, trophées).
   Ce qu'une publication porte de plus part dans ses champs (cat, g, pay, chal, ev, rp, ni) ; si les règles
   Firestore les refusent, dans une enveloppe glissée à la fin du texte (après SF_MARQUE, cmEnvTexte), que
   l'ancienne version lit sans se tromper : avec une séance, la séance au premier niveau (ce qu'elle a toujours
   lu) et le reste dans « _v2 » ; sans séance, « ~ » devant le JSON, qu'elle ne sait pas lire (elle ne montre
   que le texte et l'image). La note et le repartage vivent dans le vote du membre (votes.<uid> = {l, n, r}) : la
   règle qui laisse chacun liker une publication les laisse passer aussi. Les images en plus :
   postImg/{pid}_2, _3… (la première reste postImg/{pid}).
   Styles : publier.css. Test : cminsta.mjs (et sfeed, commu).
   ══════════════════════════════════════════════════════════════════════ */
Object.assign(CM_IC,{
  repartage:'<path d="M16.5 3l3.5 3.5L16.5 10"/><path d="M4 11.5V10a3.5 3.5 0 0 1 3.5-3.5H20"/><path d="M7.5 21L4 17.5 7.5 14"/><path d="M20 12.5V14a3.5 3.5 0 0 1-3.5 3.5H4"/>',
  etoile:'<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/>',
  etoilep:'<path class="p" d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/>',
  etoiled:'<path d="M12 3.6l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/><path class="p" d="M12 3.6v13.3l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85z"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.9 5.2 3.9 8.5s-1.3 6.1-3.9 8.5c-2.6-2.4-3.9-5.2-3.9-8.5s1.3-6.1 3.9-8.5z"/>',
  cible:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.4"/><circle class="p" cx="12" cy="12" r="1.3"/>',
  explorer:'<circle cx="12" cy="12" r="8.5"/><path d="M15.7 8.3l-2.2 5.2-5.2 2.2 2.2-5.2z"/>',
  bougies:'<path d="M7 3.5v3.5M7 17v3.5M17 3v4M17 15v3.5"/><rect x="5" y="7" width="4" height="10" rx="1"/><rect x="15" y="7" width="4" height="8" rx="1"/>',
  agrandir:'<path d="M14.5 4H20v5.5M20 4l-6.5 6.5M9.5 20H4v-5.5M4 20l6.5-6.5"/>',
  images:'<rect x="7.5" y="3.5" width="13" height="13" rx="2.5"/><path d="M16.5 20.5H6A2.5 2.5 0 0 1 3.5 18V7.5"/>',
  mur:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  tel:'<path d="M6.6 3.5h2.6l1.5 4-2 1.3a11 11 0 0 0 6.5 6.5l1.3-2 4 1.5v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  position:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  contacts:'<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="8.5" r="2.5"/><path d="M16.5 13.8c2.4.3 4 1.9 4.5 4.7"/>',
  certif:'<path class="p" d="M12 2l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"/><path class="c" d="M8.6 12.2l2.3 2.3 4.6-4.8"/>',
  coeurp:'<path class="p" d="M12 20.3l-1.2-1.1C6 14.9 3 12.2 3 8.8 3 6.1 5.1 4 7.8 4c1.5 0 3 .7 4.2 1.9C13.2 4.7 14.7 4 16.2 4 18.9 4 21 6.1 21 8.8c0 3.4-3 6.1-7.8 10.4L12 20.3z"/>',
  signetp:'<path class="p" d="M18.5 21l-6.5-4.6L5.5 21V4.8c0-.9.7-1.6 1.6-1.6h9.8c.9 0 1.6.7 1.6 1.6V21z"/>',
  bas:'<path d="M6 9l6 6 6-6"/>',
  rejouer:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.2v3.6h3.6"/>'
});
Object.assign(CM,{murs:{},murCh:{},orig:{},favs:{},g:{},gTf:{},gObs:null,pv:null,clicT:0,mac:null,macCh:false,lb:null,pkTout:false,pkOuvert:false});
/* Les catégories : le libellé, le symbole, la section du Fil où elles vont. */
var CM_CATS={
  seance:{l:'Séance',ic:'courbe',sec:'seances'},
  payout:{l:'Payout',ic:'payout',sec:'payouts'},
  challenge:{l:'Challenge validé',ic:'check',sec:'payouts'},
  macro:{l:'Analyse macro',ic:'globe',sec:'analyses'},
  micro:{l:'Analyse micro',ic:'cible',sec:'analyses'},
  analyse:{l:'Analyse',ic:'bulle',sec:'analyses'}
};
var CM_SECS=[['tout','Tout','fil'],['seances','Séances','courbe'],['payouts','Payouts','payout'],['analyses','Analyses','globe']];
var CM_DANS=[['seance','Séance','courbe'],['payout','Payout','payout'],['macro','Analyse macro','globe'],['micro','Analyse micro','cible']];
var CM_IMG_MAX=6;
var CM_ENV=new WeakMap();
// L'état du compositeur : sf.att = ce qui est joint (seance, payout, challenge, macro), sf.dans = la section choisie ;
// une séance = sf.iso (le jour) et sf.gK (le compte dont on montre le graphique).
if(!('att' in sf)){sf.att=null;sf.dans='';sf.sec='tout';sf.ana='tout'}

/* ═══ CE QU'UNE PUBLICATION PORTE ═══ */
function cmEnv(p){
  if(!p||typeof p!=='object')return {};
  var c=CM_ENV.get(p); if(c)return c;
  var E={}, t=String(p.texte||''), i=t.indexOf(SF_MARQUE);
  if(i>=0){
    var r=t.slice(i+SF_MARQUE.length);
    try{
      if(r.charAt(0)==='~'){var a=JSON.parse(r.slice(1));if(a&&typeof a==='object')E=Object.assign({},a)}
      else{
        var j=JSON.parse(r);
        if(j&&j.v===2)E=Object.assign({},j);   // l'enveloppe des premiers essais
        else if(j&&typeof j==='object'){var sj=Object.assign({},j);delete sj._v2;E=Object.assign({},j._v2&&typeof j._v2==='object'?j._v2:{},{s:sj})}
      }
    }catch(_){}
  }
  ['cat','g','pay','chal','bil','ev','rp','ni','sd'].forEach(function(k){if(p[k]!=null)E[k]=p[k]});
  if(p.s&&typeof p.s==='object')E.s=p.s;
  CM_ENV.set(p,E);
  return E;
}
function sfPayload(p){return cmEnv(p).s||null}
/* L'enveloppe : le texte, SF_MARQUE, puis ce que la publication porte de plus (x) et sa séance (s). L'ancienne
   version (la production d'avant, un onglet resté ouvert) prend ce qui suit SF_MARQUE pour une séance : avec une
   séance, ses champs restent au premier niveau et le reste va dans « _v2 » ; sans séance, « ~ » devant le JSON,
   que JSON.parse refuse — elle ne montre alors que le texte et l'image, jamais une fausse séance.
   Le tout tient en 1 900 caractères, le texte en garde au moins 400 : trop long, l'enveloppe laisse d'abord ce
   qu'aucune publication ne montre (les derniers trades de la séance, ses repères), puis des trades du graphique
   (son net et son nombre de trades restent ceux de toute la séance), puis des points de la courbe. */
function cmEnvTexte(texte,x,s){
  x=Object.assign({},x); delete x.type; delete x.s;
  s=s&&typeof s==='object'?Object.assign({},s):null; texte=String(texte||'');
  var lim=1800-Math.min(texte.length,400);
  var js=function(){return s?JSON.stringify(Object.assign({},s,{_v2:x})):'~'+JSON.stringify(Object.assign({v:2},x))}, j=js();
  if(j.length>lim&&s){delete s.tr;delete s.mk;j=js()}
  while(j.length>lim&&x.g&&x.g.t&&x.g.t.length>4){x.g=Object.assign({},x.g,{t:x.g.t.slice(0,Math.floor(x.g.t.length*.7))});j=js()}
  if(j.length>lim&&s&&Array.isArray(s.pts)&&s.pts.length>21){var P=s.pts,k=(P.length-1)/20,q=[];for(var i=0;i<=20;i++)q.push(P[Math.round(i*k)]);s.pts=q;j=js()}
  return texte.slice(0,Math.max(0,1900-j.length))+SF_MARQUE+j;
}
function cmCat(p){
  var E=cmEnv(p);
  if(E.rp&&E.rp.cat&&CM_CATS[E.rp.cat])return E.rp.cat;
  if(E.cat&&CM_CATS[E.cat])return E.cat;
  if(E.pay||E.bil)return 'payout';
  if(E.chal)return 'challenge';
  if(E.s||E.g||p.type==='seance')return 'seance';
  if(E.ev)return 'macro';
  var t=sfTexte(p);
  if(/#payout\b|\bpayouts?\b/i.test(t))return 'payout';
  if(/#challenge\b|challenge[^.\n]{0,30}\b(valid|pass|r[ée]ussi)/i.test(t))return 'challenge';
  return 'analyse';
}
function cmSecDe(cat){return (CM_CATS[cat]||CM_CATS.analyse).sec}
function cmNi(p){return p&&p.img?Math.max(1,Math.min(CM_IMG_MAX,Number(cmEnv(p).ni)||1)):0}
/* Une publication, où qu'elle soit chargée : le fil, un profil, un original repartagé, un enregistré. */
function socPost(pid){
  if(!pid)return null;
  var l=soc.posts||[], i;
  for(i=0;i<l.length;i++)if(l[i]&&l[i].id===pid)return l[i];
  var M=CM.murs||{};
  for(var u in M){var m=M[u]||[];for(i=0;i<m.length;i++)if(m[i]&&m[i].id===pid)return m[i]}
  if(CM.orig&&CM.orig[pid])return CM.orig[pid];
  if(CM.favs&&CM.favs[pid])return CM.favs[pid];
  return null;
}
function cmUsd(v){var n=Number(v)||0, c=Math.round(n*100)%100!==0;return '$'+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:c?2:0,maximumFractionDigits:2})}
function cmDateC(iso){var d=new Date(String(iso||'').slice(0,10)+'T12:00:00');return isNaN(d)?'':d.toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:d.getFullYear()!==new Date().getFullYear()?'numeric':undefined}).replace('.','')}
function cmCompteNom(d,k){
  k=String(k||'').trim(); if(!k)return '';
  var A=(d||{}).accounts||{};
  if(A[k])return typeof nomCompte==='function'?nomCompte(A[k]):k;
  var kl=k.toLowerCase(), t=Object.keys(A).find(function(n){return n.toLowerCase()===kl});
  return t&&typeof nomCompte==='function'?nomCompte(A[t]):k;
}

/* ═══ LES PAYOUTS CERTIFIÉS ═══
   Le certificat de la prop firm (la preuve du payout), rangé dans le coffre-fort : relié au payout (d.payout),
   sinon un justificatif de la même firme au même montant (2 % près), le plus proche en date — la règle du sceau
   de la vitrine (vtDonnees). Seuls ces payouts comptent dans la Communauté. Le fichier reste sur l'appareil : la
   Communauté ne voit que « certifié ». */
function cmFirmeCle(f){if(typeof jdFirmeCle==='function')return jdFirmeCle(f);return String(typeof a2FirmeTxt==='function'?a2FirmeTxt(f):f||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function cmCertifies(d){
  d=d||getUserData()||{};
  var pays=((d.accounting&&d.accounting.payouts)||[]).filter(function(r){return r&&Number(r.amount)>0})
    .slice().sort(function(a,b){return String(a.date||'')<String(b.date||'')?-1:String(a.date||'')>String(b.date||'')?1:0});
  var docs=(d.vault||[]).filter(function(x){return x&&x.doc!=='facture'});
  var ok={}, pris={};
  pays.forEach(function(p){var x=docs.find(function(z){return z.payout===p.id});if(x){ok[p.id]=x;pris[x.id]=1}});
  pays.forEach(function(p){
    if(ok[p.id])return;
    var best=null, ecart=1e18, k=cmFirmeCle(p.propfirm), v0=Number(p.amount)||0, b0=Number(p.brut)||0;
    docs.forEach(function(z){
      if(pris[z.id]||z.payout||!z.propfirm||cmFirmeCle(z.propfirm)!==k)return;
      var v=Number(z.amount)||0;
      if(!(Math.abs(v-v0)<=Math.max(1,v0*.02)||(b0&&Math.abs(v-b0)<=Math.max(1,b0*.02))))return;
      var e=Math.abs(new Date((z.date||p.date)+'T12:00:00')-new Date(String(p.date||'').slice(0,10)+'T12:00:00'));
      if(e<ecart){ecart=e;best=z}
    });
    if(best){ok[p.id]=best;pris[best.id]=1}
  });
  return ok;
}
/* Payouts (certifiés seulement : pay = leur montant, pn = leur nombre), P&L et séances vérifiées (sv = le nombre de
   comptes dont la séance du jour vient de Tradovate par la synchro, outils/tradovate/verifiee.js) par date, sur 400 jours. */
/* o.sansSwing : sans les séances swing (les positions clôturées d'un compte) — « Ta semaine » et le compositeur du scalping ;
   le profil public, lui, garde toutes les journées. Un compte démo n'y entre jamais (outils/demo/ : rien d'un compte démo ne
   part dans la Communauté, ni ne s'y propose). */
function socJours(d,o){
  d=d||{};var sansSw=!!(o&&o.sansSwing);
  var j={}, lim=new Date(Date.now()-400*864e5).toISOString().slice(0,10), C=cmCertifies(d);
  var add=function(iso,k,v){
    iso=String(iso||'').slice(0,10); v=Number(v)||0;
    if(!iso||iso<lim||!v)return;
    j[iso]=j[iso]||{pay:0,pnl:0}; j[iso][k]=Math.round(((j[iso][k]||0)+v)*100)/100;
  };
  ((d.accounting&&d.accounting.payouts)||[]).forEach(function(r){if(r&&C[r.id]&&Number(r.amount)>0){add(r.date,'pay',r.amount);add(r.date,'pn',1)}});
  Object.values(d.accounts||{}).forEach(function(a){
    if(estDemo(a))return;
    ['challenge','funded'].forEach(function(ph){((a&&a[ph]&&a[ph].days)||[]).forEach(function(x){if(sansSw&&x&&x.sw&&typeof x.sw==='object')return;add(x.date,'pnl',x.pl)})});
  });
  if(typeof tvvJours==='function'){var V=tvvJours(d,lim);Object.keys(V).forEach(function(iso){add(iso,'sv',V[iso])})}
  // Les challenges validés (cv) : le jour de leur validation (passedAt), comptes réels seulement — le Classement des
  // challenges validés (comparer.js), jour, semaine, mois.
  Object.values(d.accounts||{}).forEach(function(a){if(a&&a.state==='passed'&&!estDemo(a)&&a.passedAt)add(a.passedAt,'cv',1)});
  return j;
}
function socStats(d){
  d=d||{};
  var accs=Object.values(d.accounts||{}).filter(function(a){return a&&!estDemo(a)}), C=cmCertifies(d);
  var pays=((d.accounting&&d.accounting.payouts)||[]).filter(function(r){return r&&Number(r.amount)>0&&C[r.id]});
  var chal=accs.filter(function(a){return (a.phase||'challenge')==='challenge'});
  var val=chal.filter(function(a){return a.state==='passed'}).length, cra=chal.filter(function(a){return a.state==='blown'}).length;
  // Le challenge validé en le moins de séances (un record du Classement) : ses séances tradées, comme sur son certificat.
  var se=accs.filter(function(a){return a.state==='passed'}).map(function(a){
    return ((a.challenge&&a.challenge.days)||[]).filter(function(x){return x&&(String(x.date||'').trim()||(parseFloat(x.pl)||0))}).length}).filter(function(n){return n>0});
  var out={
    pay:pays.reduce(function(s,r){return s+(Number(r.amount)||0)},0), nPay:pays.length,
    fin:accs.filter(function(a){return a.phase==='funded'}).length, val:val,
    taux:(val+cra)?Math.round(val/(val+cra)*100):null, jours:socJours(d)
  };
  if(se.length)out.cvSe=Math.min.apply(null,se);
  return out;
}
/* Mes payouts, du plus récent : certifié, déjà partagé. */
function cmPayListe(){
  var d=getUserData()||{}, C=cmCertifies(d), pt=socProfil().partages||[];
  return ((d.accounting||{}).payouts||[]).filter(function(r){return r&&Number(r.amount)>0}).map(function(r){
    return {id:r.id,f:r.propfirm||'',c:cmCompteNom(d,r.account),v:Number(r.amount)||0,d:String(r.date||'').slice(0,10),cert:!!C[r.id],deja:pt.indexOf('pay:'+r.id)>=0};
  }).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:0});
}
// Un membre qui a des comptes démo : les états vides du compositeur le disent (seuls ses comptes réels se partagent). Sans compte
// démo, les mêmes mots qu'avant.
function cmADemo(){return typeof jdADemo==='function'&&jdADemo()}
// Les challenges validés : jamais un compte démo (vcChallenges les écarte déjà ; on s'en assure ici, la Communauté y tient).
function cmChalListe(){
  var d=getUserData()||{}, pt=socProfil().partages||[];
  return (typeof vcChallenges==='function'?vcChallenges(d):[]).filter(function(c){return !estDemo(c.a||(d.accounts||{})[c.id])}).map(function(c){
    return {id:c.id,f:c.f,c:c.nom,d:c.date,t:c.taille,se:c.nSe,v:Math.round((Number(c.pl)||0)*100)/100,deja:pt.indexOf('chal:'+c.id)>=0};
  });
}
/* La feuille des certificats : chaque payout, certifié ou non, « Ajouter le certificat » d'un clic. */
function cmCertFeuille(){
  var L=cmPayListe(), n=L.filter(function(x){return !x.cert}).length;
  CM.ed=null;
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cm-sheet-cert" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1">'
      +'<header class="cm-sheet-h"><h3 id="cm-sh-t">Tes payouts certifiés</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer" data-focus>'+cmI('croix')+'</button></header>'
      +'<div class="cm-sheet-b">'
        +'<p class="cm-cert-p">'+cmI('certif')+'<span>Seuls les payouts qui ont <b>le certificat de la prop firm</b> (PDF ou capture) comptent dans la Communauté : le classement, le pouls, ton profil. Le fichier reste dans ton coffre-fort, sur ton appareil : les autres ne voient que « certifié ».</span></p>'
        +(L.length?'<div class="cm-cert-l">'+L.map(function(x){
          return '<div class="cm-cert-i'+(x.cert?' ok':'')+'"><span class="cm-pk-lg">'+(fLogo(x.f)||cmI('firme'))+'</span>'
            +'<span class="cm-pk-tx"><b>'+esc(x.f||'Payout')+'</b><em>'+esc((x.c?x.c+' · ':'')+cmDateC(x.d))+'</em></span>'
            +'<b class="cm-cert-v" data-montant="payout">'+cmUsd(x.v)+'</b>'
            +(x.cert?'<em class="cm-cert ok">'+cmI('certif')+'Certifié</em>'
              :'<button type="button" class="cm-btn mini" onclick="cmCertAjouter(\''+esc(x.id)+'\')">'+cmI('plus')+'Ajouter le certificat</button>')
          +'</div>'}).join('')+'</div>'
          :'<p class="cm-vide-l">Aucun payout enregistré pour l’instant.</p>')
      +'</div>'
      +'<footer class="cm-sheet-pied"><span class="cm-cert-n">'+(L.length?(n?cmPl(n,'payout')+' sans certificat':'Tous tes payouts sont certifiés'):'')+'</span><button type="button" class="cm-btn" onclick="spFermer()">Fermer</button></footer>'
    +'</div>');
}
/* Le certificat d'un payout : le fichier va au coffre-fort, relié au payout ; le profil public se republie. */
function cmCertAjouter(pid){
  var d0=ensureAccountingShape(getUserData()), p=((d0.accounting||{}).payouts||[]).find(function(x){return x.id===pid});
  if(!p)return;
  var inp=document.createElement('input');inp.type='file';inp.accept='image/*,application/pdf';
  inp.onchange=async function(){
    var f=inp.files&&inp.files[0]; if(!f)return;
    if(f.size>10*1024*1024){jdAlerte({titre:'Fichier trop lourd',texte:'« '+f.name+' » dépasse 10 Mo.',type:'err'});return}
    var id=uid();
    try{await vaultPut(id,f)}catch(e){jdAlerte({titre:'Stockage impossible',texte:e.message,type:'err'});return}
    var d=ensureAccountingShape(getUserData());
    d.vault=d.vault||[];
    d.vault.push({id:id,name:f.name,type:f.type,size:f.size,added:todayISO(),date:p.date||todayISO(),propfirm:p.propfirm||'',account:p.account||'',amount:Number(p.amount)||0,payout:pid,doc:'preuve'});
    await saveUserData(d);
    sfToast('Payout certifié');
    var f2=document.querySelector('#sf-prof .cm-sheet-cert');
    if(f2)cmCertFeuille();
    // Le profil public republié (le payout compte désormais), la liste relue, la page redessinée.
    if(currentView==='commu')await socChargerPublic().catch(function(){});
    else socPublier().catch(function(){});
  };
  inp.click();
}

/* ═══ LES VOTES : LIKE, NOTE, REPARTAGE ═══ */
// Le vote d'un membre sur une publication : son like (l), sa note d'une séance (n), son repartage (r) et les
// commentaires qu'il like (c, leurs identifiants : le like d'un commentaire vit dans son vote).
function cmVote(p,u){var v=(p&&p.votes||{})[u||sfMoi()], q=v&&Number(v.p);return {l:!!(v&&v.l),n:Math.max(0,Math.min(5,Number(v&&v.n)||0)),r:!!(v&&v.r),
  c:v&&Array.isArray(v.c)?v.c.filter(function(x){return typeof x==='string'&&x}).slice(-300):[],p:v&&v.p!=null&&q>=0&&q<4&&q===Math.floor(q)?q:null}}
function cmVoteObj(v){var o={l:!!v.l,n:Math.max(0,Math.min(5,Number(v.n)||0))};if(v.r)o.r=true;if(v.c&&v.c.length)o.c=v.c.slice(-300);if(v.p!=null&&v.p>=0)o.p=v.p;return o}
async function cmVoter(pid,fn,muet){
  var p=socPost(pid); if(!p||!currentUser)return null;
  var moi=sfMoi(), v=cmVote(p,moi); fn(v); v=cmVoteObj(v);
  p.votes=Object.assign({},p.votes); p.votes[moi]=v;
  try{var F=window.fbFns, m={}; m['votes.'+moi]=v; await F.updateDoc(F.doc(window.fbDb,'posts',pid),m); return v}
  catch(e){if(!muet)jdAlerte({titre:'Non enregistré',texte:e.message,type:'err'});return null}
}
function cmNotes(p){var L=[];Object.keys((p&&p.votes)||{}).forEach(function(u){var n=Number((p.votes[u]||{}).n)||0;if(n>=1&&n<=5&&u!==p.uid)L.push(n)});return L}
function cmNoteFr(x){return (Math.round(x*10)/10).toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})}
function cmRepartages(p){return Object.keys((p&&p.votes)||{}).filter(function(u){return p.votes[u]&&p.votes[u].r}).length}
function cmEtoilesHTML(moy){
  var h='';for(var i=1;i<=5;i++)h+=cmI(moy>=i-.25?'etoilep':moy>=i-.75?'etoiled':'etoile',moy>=i-.75?'on':'');
  return '<span class="cm-etoiles" aria-hidden="true">'+h+'</span>';
}
/* La note d'une séance : cinq étoiles pour les autres ; la moyenne de la communauté pour l'auteur. */
function cmNoteHTML(p){
  var L=cmNotes(p), moy=L.length?L.reduce(function(a,b){return a+b},0)/L.length:0, pid=esc(p.id);
  var moyTxt=L.length?'<b>'+cmNoteFr(moy)+'</b> · '+cmPl(L.length,'note'):'Pas encore notée';
  if(p.uid===sfMoi())return '<div class="cm-note mien" id="sf-nt-'+pid+'" role="img" aria-label="'+esc(L.length?'Note de la communauté : '+cmNoteFr(moy)+' sur 5, '+cmPl(L.length,'note'):'Séance pas encore notée')+'">'
    +cmEtoilesHTML(moy)+'<span class="cm-note-t">'+moyTxt+'</span></div>';
  var v=cmVote(p).n;
  return '<div class="cm-note" id="sf-nt-'+pid+'"><span class="cm-note-l">Note cette séance</span>'
    +'<div class="cm-note-r" role="radiogroup" aria-label="Note cette séance, de 1 à 5 étoiles" onkeydown="cmNoteTouche(event)">'
    +[1,2,3,4,5].map(function(i){
      return '<button type="button" role="radio" aria-checked="'+(v===i)+'" tabindex="'+((v||1)===i?0:-1)+'" aria-label="'+i+' étoile'+(i>1?'s':'')+'" class="'+(i<=v?'on':'')+'" onclick="sfNoter(\''+pid+'\','+i+')">'+cmI(i<=v?'etoilep':'etoile')+'</button>';
    }).join('')+'</div><span class="cm-note-t">'+moyTxt+'</span></div>';
}
async function sfNoter(pid,n){
  var p=socPost(pid); if(!p||p.uid===sfMoi())return;
  if(!socProfil().pseudo){openSettings();return}
  var v=await cmVoter(pid,function(v){v.n=v.n===n?0:n});
  cmNoteMaj(pid,true);
  if(v)sfToast(v.n?'Ta note : '+v.n+' sur 5':'Note retirée');
}
function cmNoteMaj(pid,foc){
  var p=socPost(pid); if(!p)return;
  document.querySelectorAll('[id="sf-nt-'+pid+'"]').forEach(function(el){
    var a=document.activeElement&&el.contains(document.activeElement);
    el.outerHTML=cmNoteHTML(p);
    if(a||foc){var n=document.getElementById('sf-nt-'+pid),b=n&&(n.querySelector('[aria-checked=true]')||n.querySelector('button'));if(b&&a)b.focus()}
  });
}
function cmNoteTouche(e){
  var g=e.currentTarget, l=[].slice.call(g.querySelectorAll('button')), i=l.indexOf(document.activeElement);
  if(i<0||!/^(ArrowLeft|ArrowRight|ArrowUp|ArrowDown|Home|End)$/.test(e.key))return;
  e.preventDefault();
  var j=e.key==='Home'?0:e.key==='End'?l.length-1:Math.max(0,Math.min(l.length-1,i+(/Right|Up/.test(e.key)?1:-1)));
  l.forEach(function(b,k){b.tabIndex=k===j?0:-1});l[j].focus();
}

/* ── Le repartage : une publication à soi qui porte l'original (rp) ; le vote de l'original le compte (r). ── */
function cmMesRepartages(oid){
  var moi=sfMoi(), out=[], vus={};
  (soc.posts||[]).concat(CM.murs[moi]||[]).forEach(function(p){if(p&&p.uid===moi&&!vus[p.id]){vus[p.id]=1;var E=cmEnv(p);if(E.rp&&E.rp.pid===oid)out.push(p)}});
  return out;
}
function sfRepartager(pid){
  cmMenusFermer();
  var p=socPost(pid); if(!p)return;
  if(!socProfil().pseudo){openSettings();return}
  var E=cmEnv(p), oid=E.rp?E.rp.pid:pid, o=socPost(oid);
  if(!o){sfToast('Cette publication n’est plus disponible');return}
  if(o.uid===sfMoi()){sfToast('C’est ta publication : l’avion la partage ailleurs');return}
  var deja=cmMesRepartages(oid).length||cmVote(o).r;
  CM.ed=null;
  cmCalqueOuvrir('<div class="cm-ov-fond" onclick="spFermer()"></div>'
    +'<div class="cm-sheet cm-sheet-rp" role="dialog" aria-modal="true" aria-labelledby="cm-sh-t" tabindex="-1">'
      +'<header class="cm-sheet-h"><h3 id="cm-sh-t">Repartager</h3><button type="button" class="cm-rond" onclick="spFermer()" aria-label="Fermer">'+cmI('croix')+'</button></header>'
      +'<div class="cm-sheet-b">'
        +(deja?'<p class="cm-rp-deja">'+cmI('repartage')+'Tu l’as déjà repartagée : tes abonnés la voient dans ton fil.</p>':'')
        +'<label class="cm-champ"><span>Ton mot <em>facultatif</em></span><textarea id="cm-rp-t" maxlength="500" rows="2" placeholder="Pourquoi tu la partages…" data-focus></textarea></label>'
        +cmEmbedHTML(oid,{statique:true})
      +'</div>'
      +'<footer class="cm-sheet-pied">'+(deja?'<button type="button" class="cm-btn cm-danger" onclick="cmRepartageRetirer(\''+esc(oid)+'\')">'+cmI('poubelle')+'Retirer mon repartage</button>':'<button type="button" class="cm-btn" onclick="spFermer()">Annuler</button>')
        +'<button type="button" class="cm-btn cm-dore" onclick="cmRepartagerOk(\''+esc(oid)+'\')">'+cmI('repartage')+'Repartager</button></footer>'
    +'</div>');
  socImages();
  // après la feuille (cmCalqueOuvrir lui donne le focus à l'image suivante) : le champ prend la main, quel que soit le temps de
  // l'image — un délai fixe perdait la course quand l'image tardait (le mode clair, une machine chargée)
  requestAnimationFrame(function(){var t=document.getElementById('cm-rp-t');if(t)t.focus()});
}
async function cmRepartagerOk(oid){
  var o=socPost(oid), P=socProfil(); if(!o||!P.pseudo||soc.envoi)return;
  var t=String((document.getElementById('cm-rp-t')||{}).value||'').trim().slice(0,500);
  var rp={pid:oid,uid:o.uid,pseudo:o.pseudo||sf.noms[o.uid]||'Trader',cat:cmCat(o)};
  var F=window.fbFns, base={uid:currentUser.uid,pseudo:P.pseudo,texte:t,img:false,cree:Date.now(),votes:{},nCom:0}, mini=sfMini(), ref;
  soc.envoi=true;
  try{
    try{ref=await F.addDoc(F.collection(window.fbDb,'posts'),Object.assign({},base,{cat:rp.cat,rp:rp},mini?{av:mini}:{}))}
    catch(e){
      if(e.code!=='permission-denied'&&e.code!=='invalid-argument')throw e;
      ref=await F.addDoc(F.collection(window.fbDb,'posts'),Object.assign({},base,{texte:cmEnvTexte(t,{cat:rp.cat,rp:rp},null)}));
    }
    await cmVoter(oid,function(v){v.r=true},true);
    spFermer(true); sfToast('Repartagée'); sf.pubie=ref.id;
    if(typeof notifPostNeuf==='function')notifPostNeuf(ref.id);   // la cloche suit tout de suite ses likes (barre.js)
  }catch(e){jdAlerte({titre:'Repartage impossible',texte:e.code==='permission-denied'?'Les règles Firestore de la Communauté ne sont pas encore publiées.':e.message,type:'err'})}
  soc.envoi=false;
  cmApresPublier();
}
async function cmRepartageRetirer(oid){
  var L=cmMesRepartages(oid), F=window.fbFns;
  try{for(var i=0;i<L.length;i++)await F.deleteDoc(F.doc(window.fbDb,'posts',L[i].id))}catch(e){jdAlerte({titre:'Action impossible',texte:e.message,type:'err'});return}
  await cmVoter(oid,function(v){v.r=false},true);
  spFermer(true); sfToast('Repartage retiré');
  cmApresPublier();
}
function cmApresPublier(){soc.posts=null;CM.murs[sfMoi()]=null;CM.favs={};if(currentView==='commu')renderCommu()}
/* L'original d'un repartage, s'il n'est pas déjà chargé : lu une fois. */
async function cmOrigsCharger(){
  var ids={}, F=window.fbFns;
  var tous=(soc.posts||[]).slice();Object.keys(CM.murs).forEach(function(u){(CM.murs[u]||[]).forEach(function(p){tous.push(p)})});
  tous.forEach(function(p){var E=cmEnv(p);if(E.rp&&E.rp.pid&&!socPost(E.rp.pid)&&CM.orig[E.rp.pid]===undefined)ids[E.rp.pid]=1});
  var L=Object.keys(ids).slice(0,20); if(!L.length||!F)return;
  await Promise.all(L.map(function(id){
    CM.orig[id]=null;
    return F.getDoc(F.doc(window.fbDb,'posts',id)).then(function(x){CM.orig[id]=x.exists()?Object.assign({id:id},x.data()):false}).catch(function(){CM.orig[id]=false});
  }));
  document.querySelectorAll('[data-emb]').forEach(function(el){
    var id=el.dataset.emb; if(socPost(id)||CM.orig[id]===false)el.outerHTML=cmEmbedHTML(id,{statique:el.classList.contains('st')});
  });
  socImages();
}
/* Une publication dans une autre : l'original d'un repartage. */
function cmEmbedHTML(oid,o){
  o=o||{};
  var p=socPost(oid), st=o.statique?' st':'';
  if(!p)return '<div class="cm-emb vide'+st+'" data-emb="'+esc(oid)+'">'+(CM.orig[oid]===false?cmI('cadenas')+'<span>Cette publication n’est plus disponible.</span>':'<i class="sq" style="height:14px;width:60%"></i>')+'</div>';
  if(sfPrive(p.uid))return '<div class="cm-emb vide'+st+'" data-emb="'+esc(oid)+'">'+cmI('cadenas')+'<span>Elle vient d’un profil privé.</span></div>';
  var nom=p.pseudo||sf.noms[p.uid]||'Trader', txt=sfTexte(p), C=CM_CATS[cmCat(p)]||CM_CATS.analyse;
  return '<div class="cm-emb'+st+'" data-emb="'+esc(oid)+'"'+(o.statique?'':' role="link" tabindex="0" onclick="cmPostOuvrir(\''+esc(oid)+'\')" onkeydown="cmEntree(event)" aria-label="Voir la publication de '+esc(nom)+'"')+'>'
    +'<div class="cm-emb-h">'+cmAv(p.uid,nom,'xs',false)+'<b>'+esc(nom)+'</b><span>'+sfTemps(p.cree)+' · '+esc(C.l)+'</span></div>'
    +(txt?'<p class="cm-emb-t">'+esc(txt.slice(0,260))+(txt.length>260?'…':'')+'</p>':'')
    +cmMediaHTML(p,{mini:true})
  +'</div>';
}

/* ═══ LES IMAGES : PLUSIEURS PAR PUBLICATION ═══ */
function cmImgs(){
  if(!Array.isArray(soc.imgs))soc.imgs=[];
  if(soc.img){soc.imgs.unshift(soc.img);soc.img=null}
  if(soc.imgs.length>CM_IMG_MAX)soc.imgs.length=CM_IMG_MAX;
  return soc.imgs;
}
/* Comme socCompresser, avec une limite par image (plus basse quand il y en a plusieurs). */
function cmCompresser(f,lim){
  lim=lim||900000;
  return new Promise(function(ok,ko){
    var url=URL.createObjectURL(f), im=new Image();
    im.onload=function(){
      URL.revokeObjectURL(url);
      var w=im.naturalWidth, h=im.naturalHeight, q=.85;
      if(w>1600){h=Math.round(h*1600/w);w=1600}
      var c=document.createElement('canvas');
      for(var k=0;k<12;k++){
        c.width=w;c.height=h;
        var x=c.getContext('2d'); x.fillStyle='#000';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
        var out=c.toDataURL('image/jpeg',q);
        if(out.length<lim)return ok(out);
        if(q>.56)q-=.1; else {w=Math.round(w*.8);h=Math.round(h*.8)}
      }
      ko(new Error('image trop lourde, même compressée'));
    };
    im.onerror=function(){URL.revokeObjectURL(url);ko(new Error('image illisible'))};
    im.src=url;
  });
}
async function cmImgsAjouter(fichiers){
  var L=[].slice.call(fichiers||[]).filter(Boolean), I=cmImgs();
  var ok=L.filter(function(f){return /^image\//.test(f.type||'')});
  if(!ok.length){if(L.length)jdAlerte({titre:'Seules les images passent',texte:'Une capture ou une photo : PNG, JPEG ou WebP.',type:'err'});return}
  var place=CM_IMG_MAX-I.length;
  if(place<=0){sfToast(CM_IMG_MAX+' images au plus par publication');return}
  if(ok.length>place){sfToast(CM_IMG_MAX+' images au plus : les premières sont gardées');ok=ok.slice(0,place)}
  var lim=I.length+ok.length>1?560000:900000;
  for(var i=0;i<ok.length;i++){try{I.push(await cmCompresser(ok[i],lim))}catch(e){jdAlerte({titre:'Image refusée',texte:(ok[i].name?'« '+ok[i].name+' » : ':'')+e.message,type:'err'})}}
  renderCommu();
}
async function socChoisirImage(f){if(f)await cmImgsAjouter([f])}
function cmImgRetirer(k){
  var I=cmImgs(), x=I[k]; I.splice(k,1);
  if(x&&x===sf.certImg)sf.certImg=null;
  renderCommu();
}
/* Les images d'une publication : la première (postImg/{pid}), les suivantes (postImg/{pid}_2…) ; une image
   qui n'arrive pas quitte le carrousel. Les diapositives au-delà de la deuxième attendent qu'on y aille. */
async function socImages(){
  var els=document.querySelectorAll('#soc-host img[data-pid],#cm-pv img[data-pid],#sf-prof img[data-pid]');
  var F=window.fbFns;
  for(var k=0;k<els.length;k++){
    var el=els[k]; if(el.dataset.ok||el.hasAttribute('data-tard'))continue;
    el.dataset.ok='1';
    var pid=el.getAttribute('data-pid'), n=+el.getAttribute('data-k')||0, cle=n?pid+'_'+(n+1):pid;
    try{
      if(socImgCache[cle]===undefined||socImgCache[cle]===''&&!n){
        var s=await F.getDoc(F.doc(window.fbDb,'postImg',cle)), d=s.exists()?String(s.data().data||''):'';
        socImgCache[cle]=d.indexOf('data:image/')===0?d:'';
      }
      // L'image paraît en fondu une fois chargée (publier.css : cm-ok).
      if(socImgCache[cle]){el.addEventListener('load',function(){this.classList.add('cm-ok')},{once:true});el.src=socImgCache[cle];if(el.complete&&el.naturalWidth)el.classList.add('cm-ok')}
      else cmImgManque(el);
    }catch(_){cmImgManque(el)}
  }
}
function cmImgManque(el){
  var s=el.closest('.cm-car-s');
  if(s&&s.parentNode&&s.parentNode.children.length>1){var car=s.closest('.cm-car');s.remove();cmCarMaj(car);return}
  el.alt='Image indisponible';el.classList.add('ko');
}
function cmCarrouselHTML(p,nom,o){
  o=o||{};
  var n=cmNi(p), pid=esc(p.id);
  if(!n)return '';
  if(n===1||o.mini)return '<div class="cm-media cm-media-img'+(n>1?' multi':'')+'" data-carre'+(o.mini?'':' ondblclick="sfDouble(event,\''+pid+'\')"')+'>'
    +'<img data-pid="'+pid+'" alt="Image partagée par '+esc(nom)+'"'+(o.mini?'':' onclick="cmImgClic(\''+pid+'\',0)"')+'/>'
    +(n>1?'<span class="cm-car-ic" aria-label="'+n+' images">'+cmI('images')+'</span>':'')+'</div>';
  var s='', pts='';
  for(var k=0;k<n;k++){
    s+='<div class="cm-car-s" role="group" aria-roledescription="diapositive" aria-label="'+(k+1)+' sur '+n+'"><img data-pid="'+pid+'" data-k="'+k+'"'+(k>1?' data-tard':'')+' alt="Image '+(k+1)+' sur '+n+', partagée par '+esc(nom)+'" onclick="cmImgClic(\''+pid+'\','+k+')"/></div>';
    pts+='<i'+(k?'':' class="on"')+'></i>';
  }
  var Ec=cmEnv(p);
  return '<div class="cm-media cm-car'+(Ec.pay||Ec.chal?' cm-car-cert':'')+'" ondblclick="sfDouble(event,\''+pid+'\')" aria-roledescription="carrousel" aria-label="'+n+' images">'
    +'<div class="cm-car-r" data-carre onscroll="cmCarDefile(this)" tabindex="0" onkeydown="cmCarTouche(event)" aria-label="'+n+' images : flèches gauche et droite">'+s+'</div>'
    +'<span class="cm-car-n" aria-hidden="true">1/'+n+'</span>'
    +'<button type="button" class="cm-car-b g" aria-label="Image précédente" ondblclick="event.stopPropagation()" onclick="event.stopPropagation();cmCarAller(this,-1)" disabled>'+cmI('gauche')+'</button>'
    +'<button type="button" class="cm-car-b d" aria-label="Image suivante" ondblclick="event.stopPropagation()" onclick="event.stopPropagation();cmCarAller(this,1)">'+cmI('droite')+'</button>'
    +'<span class="cm-car-pts" aria-hidden="true">'+pts+'</span></div>';
}
function cmCarMaj(car){
  if(!car)return;
  var r=car.querySelector('.cm-car-r'), n=r.children.length, i=Math.max(0,Math.min(n-1,Math.round(r.scrollLeft/Math.max(1,r.clientWidth))));
  var c=car.querySelector('.cm-car-n'); if(c)c.textContent=(i+1)+'/'+n;
  var pts=car.querySelector('.cm-car-pts'); if(pts){while(pts.children.length>n)pts.lastChild.remove();[].forEach.call(pts.children,function(x,k){x.classList.toggle('on',k===i)})}
  var g=car.querySelector('.cm-car-b.g'), d=car.querySelector('.cm-car-b.d');
  if(g)g.disabled=i<=0; if(d)d.disabled=i>=n-1;
  if(n<2){car.classList.add('seule')}
}
function cmCarDefile(r){
  var car=r.closest('.cm-car');
  var t=r.querySelectorAll('img[data-tard]'); if(t.length){t.forEach(function(x){x.removeAttribute('data-tard')});socImages()}
  cmCarMaj(car);
}
function cmCarAller(b,s){var r=b.closest('.cm-car').querySelector('.cm-car-r');r.scrollBy({left:s*r.clientWidth,behavior:cmCalme()?'auto':'smooth'})}
function cmCarTouche(e){
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();e.stopPropagation();
  var r=e.currentTarget;r.scrollBy({left:(e.key==='ArrowRight'?1:-1)*r.clientWidth,behavior:cmCalme()?'auto':'smooth'});
}
/* Un clic sur une image l'agrandit ; un double-clic la like (le clic attend un instant). */
function cmImgClic(pid,k){clearTimeout(CM.clicT);CM.clicT=setTimeout(function(){cmLbOuvrir(pid,k)},240)}
function sfAgrandir(pid){cmLbOuvrir(pid,0)}
function socAgrandir(pid){cmLbOuvrir(pid,0)}
function cmLbOuvrir(pid,k){
  var p=socPost(pid), n=p?cmNi(p):1, lb=document.getElementById('soc-lb'); if(!lb)return;
  CM.lb={pid:pid,k:Math.max(0,Math.min(n-1,k|0)),n:n};
  lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Image agrandie');lb.setAttribute('data-casse','non');
  if(!lb.querySelector('.cm-lb-x'))lb.insertAdjacentHTML('beforeend','<button type="button" class="cm-lb-x" aria-label="Fermer l’image">'+cmI('croix')+'</button>');
  if(!lb.querySelector('.cm-lb-b'))lb.insertAdjacentHTML('beforeend','<button type="button" class="cm-lb-b g" aria-label="Image précédente" onclick="event.stopPropagation();cmLbAller(-1)">'+cmI('gauche')+'</button>'
    +'<button type="button" class="cm-lb-b d" aria-label="Image suivante" onclick="event.stopPropagation();cmLbAller(1)">'+cmI('droite')+'</button><span class="cm-lb-n" aria-live="polite"></span>');
  lb.classList.add('on','cm-lb');
  document.removeEventListener('keydown',cmLbTouche,true); document.addEventListener('keydown',cmLbTouche,true);
  cmLbMontrer();
}
/* ← → d'une image à l'autre tant que la visionneuse est ouverte (Échap la ferme, comme avant). */
function cmLbTouche(e){
  var lb=document.getElementById('soc-lb');
  if(!lb||!lb.classList.contains('on')){document.removeEventListener('keydown',cmLbTouche,true);return}
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();e.stopPropagation();
  cmLbAller(e.key==='ArrowRight'?1:-1);
}
async function cmLbMontrer(){
  var L=CM.lb, lb=document.getElementById('soc-lb'); if(!L||!lb)return;
  var cle=L.k?L.pid+'_'+(L.k+1):L.pid, img=lb.querySelector('img');
  lb.classList.toggle('multi',L.n>1);
  var c=lb.querySelector('.cm-lb-n'); if(c)c.textContent=L.n>1?(L.k+1)+' / '+L.n:'';
  var g=lb.querySelector('.cm-lb-b.g'), d=lb.querySelector('.cm-lb-b.d'); if(g)g.disabled=L.k<=0; if(d)d.disabled=L.k>=L.n-1;
  if(socImgCache[cle]===undefined){
    try{var F=window.fbFns, s=await F.getDoc(F.doc(window.fbDb,'postImg',cle)), x=s.exists()?String(s.data().data||''):'';socImgCache[cle]=x.indexOf('data:image/')===0?x:''}catch(_){socImgCache[cle]=''}
  }
  if(CM.lb!==L)return;
  if(img){img.src=socImgCache[cle]||'';img.alt=socImgCache[cle]?'Image '+(L.k+1)+(L.n>1?' sur '+L.n:''):'Image indisponible'}
}
function cmLbAller(s){var L=CM.lb;if(!L)return;var k=Math.max(0,Math.min(L.n-1,L.k+s));if(k===L.k)return;L.k=k;cmLbMontrer()}

/* ═══ LE GRAPHIQUE RELIÉ AU COMPTE ═══
   Une séance d'un compte : ses trades (heure, sens, prix, net) et son contrat ; à l'affichage, les vraies bougies
   du contrat continu (api/bougies, comme le graphique de la séance) et les trades posés dessus. Petit dans le fil,
   immobile (la molette fait défiler la page) ; « Agrandir » l'ouvre en grand, où l'on zoome et change d'unité.
   Jamais la séance d'un compte démo : elle ne se propose ni ne part (outils/demo/). */
function cmGJours(){
  var d=getUserData()||{}, J={}, lim=new Date(Date.now()-45*864e5).toISOString().slice(0,10);
  Object.keys(d.accounts||{}).forEach(function(k){
    var a=d.accounts[k];
    if(estDemo(a))return;
    ['challenge','funded'].forEach(function(ph){
      var pd=a&&a[ph]; if(!pd||!pd.tv||!Array.isArray(pd.tv.trades))return;
      pd.tv.trades.forEach(function(t){
        if(!t.date||t.date<lim||t.date>todayISO())return;
        var j=J[t.date]||(J[t.date]={}), x=j[k]||(j[k]={k:k,ph:ph,nom:typeof nomCompte==='function'?nomCompte(a):k,f:a.propFirm||'',n:0});
        x.n++;
      });
    });
  });
  return Object.keys(J).sort().reverse().map(function(iso){return {iso:iso,cpts:Object.keys(J[iso]).map(function(k){return J[iso][k]}).sort(function(a,b){return b.n-a.n})}});
}
/* Les trades d'un compte, un jour (la phase qui les a : un compte n'a qu'une phase par date) et leur barème. */
function cmGListe(iso,k){
  var d=getUserData()||{}, a=(d.accounts||{})[k]; if(!a||estDemo(a))return null;
  var r=null;
  ['challenge','funded'].forEach(function(x){
    var pd=a[x]; if(r||!pd||!pd.tv||!Array.isArray(pd.tv.trades))return;
    var m=pd.tv.trades.filter(function(t){return t.date===iso});
    if(m.length)r={a:a,ph:x,l:typeof tvTrier==='function'?tvTrier(m):m,taux:tvTauxFn(pd,a)};
  });
  return r;
}
/* Le graphique d'une séance : ses trades (80 au plus) ; le net et le nombre de trades comptent toute la séance. */
function cmGPayload(iso,k){
  var d=getUserData()||{}, G=cmGListe(iso,k); if(!G)return null;
  var a=G.a, l=G.l, taux=G.taux;
  var tzc={'Europe/Paris':'P','America/New_York':'NY','America/Chicago':'C','UTC':'U'}[d.tvFuseau||'Europe/Paris']||'P';
  var nt=function(t){return Math.round((Number(tvNet(t,taux))||0)*100)/100}, net=0;
  l.forEach(function(t){net+=nt(t)});
  var T=l.slice(0,80).map(function(t){
    return [String(t.t0||''),String(t.t1||''),t.ent,t.sor,t.sens==='S'?'S':'L',t.qty||1,nt(t),Math.max(0,Number(t.sec)||0)].join('|')});
  var out={iso:iso,k:k,cpt:typeof nomCompte==='function'?nomCompte(a):k,f:a.propFirm||'',sym:(typeof sgRacine==='function'?sgRacine((l.find(function(t){return t.sym})||{}).sym):'')||(typeof scRacine==='function'?scRacine(l):''),tz:tzc,n:l.length,net:Math.round(net*100)/100,t:T};
  // Ses trades viennent tous de Tradovate (la synchro) : la séance publiée est « vérifiée » (v:1).
  if(typeof tvvLot==='function'&&tvvLot(l).v)out.v=1;
  return out;
}
/* La séance d'un compte, un jour (ce que montre la carte de séance, ses records compris), sur les mêmes trades que son graphique. */
function cmSeanceCompte(iso,k){
  var G=cmGListe(iso,k); if(!G)return null;
  var cpt=typeof nomCompte==='function'?nomCompte(G.a):k;
  var s=sfSeance(G.l.map(function(t){return {t0:t.t0,t1:t.t1,ent:t.ent,sor:t.sor,sens:t.sens,qty:t.qty,net:tvNet(t,G.taux),cpt:cpt}}),iso,0);
  s.prs=sfRecords(s);
  if(typeof tvvLot==='function'&&tvvLot(G.l).v)s.v=1;
  return s;
}
function cmGTrades(g){
  return ((g&&g.t)||[]).map(function(x){var a=String(x).split('|');
    return {t0:a[0],t1:a[1],ent:+a[2],sor:+a[3],sens:a[4]==='S'?'S':'L',qty:+a[5]||1,net:+a[6]||0,sec:+a[7]||0,sym:g.sym||''}});
}
function cmGStats(g){
  var L=cmGTrades(g), net=0, gg=0, cum=0, pts=[0];
  var tri=L.slice().sort(function(a,b){return coachSec(a.t1||a.t0)-coachSec(b.t1||b.t0)});
  tri.forEach(function(t){net+=t.net;if(t.net>0)gg++;cum+=t.net;pts.push(Math.round(cum*100)/100)});
  var d0=L.length?Math.min.apply(null,L.map(function(t){return coachSec(t.t0)})):0, d1=L.length?Math.max.apply(null,L.map(function(t){return coachSec(t.t1||t.t0)})):0;
  // Le net et le nombre de trades de toute la séance (le graphique n'en porte que 80 au plus).
  var tot=Number(g&&g.n)>L.length;
  return {L:L,n:tot?Number(g.n):L.length,net:g&&isFinite(g.net)&&g.net!==null&&tot?Number(g.net):Math.round(net*100)/100,win:L.length?Math.round(gg/L.length*100):null,pts:pts,d0:d0,d1:d1,
    best:L.length?Math.max.apply(null,L.map(function(t){return t.net})):null,pire:L.length?Math.min.apply(null,L.map(function(t){return t.net})):null,partiel:tot};
}
/* La séance publiée : son graphique relié au compte (les vraies bougies et ses trades), son titre (« Séance du jeudi
   matin »), ses chiffres et ses records ; « Agrandir » l'ouvre en grand. Refait le 23 octobre 2026 (« un truc meilleur
   avec un effet wow ») : le net en grand et son récit sur la même ligne, la courbe du P&L de la séance sous les bougies,
   la séance qui se rejoue quand on la voit (voir « LA SÉANCE QUI SE REJOUE »), « Rejouer » dans l'en-tête. */
function cmGrapheHTML(p,o){
  // Au dessin d'une appli de Bourse : le titre de la séance et sa ligne (la date, les heures, le contrat), le net publié en
  // grand, les vraies bougies sur toute la largeur, trois chiffres (trades, réussite, durée) et les records.
  o=o||{};
  var E=cmEnv(p), g=E.g; if(!g)return '';
  var S=cmGStats(g), up=S.net>=0, pid=esc(p.id), s=E.s&&typeof E.s==='object'?E.s:null;
  var titre=s&&s.titre?s.titre:'Séance du '+cmDateC(g.iso);
  var sous=[s&&s.titre?cmDateC(g.iso):'',S.L.length?sfHM(S.d0)+' → '+sfHM(S.d1):'',g.sym||'',o.cpt||o.mini?g.cpt||'':''].filter(Boolean).join(' · ');
  var net='<b class="cm-net cm-g-net '+(up?'pos':'neg')+'">'+tvSigne(S.net)+'</b>';
  // « Vérifiée » (ses trades viennent de Tradovate par la synchro) : dans l'en-tête, comme sur la carte d'une séance.
  var ver=cmVerifieeHTML(g);
  var rj=o.mini?'':'<button type="button" class="cm-rond cm-g-rj" onclick="event.stopPropagation();cmGRejouerBtn(this)" aria-label="Rejouer la séance" data-tip="Rejouer la séance">'+cmI('rejouer')+'</button>';
  var tete='<div class="cm-g-h"><div><b>'+esc(titre)+'</b><span>'+esc(sous)+'</span></div>'
    +(o.mini?net:ver+rj+'<button type="button" class="cm-rond cm-g-ag" onclick="event.stopPropagation();cmGOuvrir(\''+pid+'\')" aria-label="Agrandir le graphique" data-tip="Agrandir">'+cmI('agrandir')+'</button>')+'</div>';
  if(o.mini)return '<div class="cm-g mini '+(up?'hausse':'baisse')+'" data-montant="seance">'+tete+sfCourbe(S.pts,null,{h:90})+(ver?'<div class="cm-g-v">'+ver+'</div>':'')+'</div>';
  var fig=function(v,l){return '<span class="cm-g-f"><b>'+v+'</b> '+l+'</span>'};
  var prs=s&&Array.isArray(s.prs)&&s.prs.length?'<div class="cm-prs">'+s.prs.slice(0,3).map(function(r){return '<span>'+cmI('trophee')+esc(r)+'</span>'}).join('')+'</div>':'';
  var dit='Graphique de la séance : '+cmPl(S.n,'trade')+' posés sur les bougies du '+(g.sym||'contrat')+', et la courbe du P&L de la séance dessous';
  return '<div class="cm-g '+(up?'hausse':'baisse')+'" data-montant="seance">'+tete
    +'<div class="cm-g-nl">'+net+'<span class="cm-g-mo" aria-hidden="true"></span></div>'
    +'<div class="sg sg-com cm-g-sg" data-cmg="'+pid+'" data-casse="non" role="img" aria-label="'+esc(dit)+'" ondblclick="event.stopPropagation()"><div class="sg-zone"><div class="sg-c"></div><div class="sg-tip" aria-hidden="true"></div><span class="cm-g-bl" aria-hidden="true">P&amp;L de la séance</span></div><span class="sg-etat"></span></div>'
    +'<div class="cm-g-k">'+fig(S.n,S.n>1?'trades':'trade')+(S.win!=null?fig(S.win+' %','réussite'):'')+(S.L.length?fig(sfDuree(S.d1-S.d0),'durée'):'')+'</div>'
    +prs
  +'</div>';
}
/* « Vérifiée » : la séance publiée (son graphique g, ou sa carte s) dont les trades viennent de Tradovate par la synchro
   — la pastille de « Certifié » (grise, le sceau blanc). Comme un payout certifié, elle ne se fabrique pas à la main.
   La synchro n'est qu'au compte de Hichem (tvvVoir, outils/tradovate/verifiee.js) : un autre membre ne voit aucune séance
   vérifiée, pas même celle d'un autre (ni pastille, ni sceau du mur, ni « séance vérifiée » du pouls, ni filtre d'Explorer). */
function cmVerifiee(x){return !!(x&&typeof x==='object'&&Number(x.v)===1)&&typeof tvvVoir==='function'&&tvvVoir()}
function cmVerifieeHTML(x,court){
  if(!cmVerifiee(x))return '';
  var t='Séance vérifiée : ses trades viennent de Tradovate, par la synchro de Minotor — pas d’une saisie à la main.';
  return '<em class="cm-cert ok cm-vrf" role="img" aria-label="'+esc(t)+'" data-tip="'+esc(t)+'">'+cmI('certif')+(court?'':'Vérifiée')+'</em>';
}
/* Les graphiques se montent quand on les voit (un relevé de bougies chacun). Une publication ouverte en grand (#cm-pv) a sa
   propre clé : elle ne retire pas le graphique de la même publication restée dans la page derrière. */
function cmGMonterTout(root){
  Object.keys(CM.g).forEach(function(k){var G=CM.g[k];if(G&&G.hote&&!G.hote.isConnected){cmGRjArret(G);if(G.rjObs){G.rjObs.disconnect();G.rjObs=null}try{G.chart.remove()}catch(_){}delete CM.g[k]}});
  var els=(root||document).querySelectorAll('.sg[data-cmg]');
  if(!els.length)return;
  var monter=function(el){
    if(el._cmg)return; el._cmg=1;
    var pid=el.dataset.cmg, g=pid==='compo'?cmGCompo():cmEnv(socPost(pid)||{}).g;
    if(g)cmGMonter(el,g,el.dataset.cmgk||(el.closest('#cm-pv')?'pv:':'')+pid,{statique:!el.closest('#cm-gv')});
  };
  if(!('IntersectionObserver' in window)){els.forEach(monter);return}
  if(!CM.gObs)CM.gObs=new IntersectionObserver(function(es,ob){es.forEach(function(en){if(en.isIntersecting){ob.unobserve(en.target);monter(en.target)}})},{rootMargin:'200px 0px'});
  els.forEach(function(el){if(!el._cmg)CM.gObs.observe(el)});
}
async function cmGMonter(el,g,cle,o){
  o=o||{};
  var L=cmGTrades(g);
  if(!L.length||typeof sgCharger!=='function'){cmGRepli(el,g,'');return}
  var tz=(typeof SC_TZ==='object'&&SC_TZ[g.tz])||'Europe/Paris', racine=g.sym||(typeof scRacine==='function'?scRacine(L):'');
  if(!racine){cmGRepli(el,g,'Contrat inconnu');return}
  var tf=CM.gTf[cle]||sgTfDefaut(g.iso);
  var T=L.map(function(t){var e=sgUtc(g.iso,t.t0,tz);return {t:t,e:e,x:e+Math.max(0,t.sec||0),net:t.net}});
  var de=Math.min.apply(null,T.map(function(x){return x.e})), a=Math.max.apply(null,T.map(function(x){return x.x}));
  sgEtat(el,'Chargement…');
  var D=await sgCharger(racine,tf,de,a);
  if(!el.isConnected)return;
  var err=sgErreur(D); if(err){cmGRepli(el,g,err);return}
  sgEtat(el,D.tf!==tf?'Affiché en '+D.tf+' : le '+tf+' n’existe plus pour cette date':'',D.tf!==tf?'info':'');
  var av=CM.g[cle]; if(av){try{cmGRjArret(av);if(av.rjObs){av.rjObs.disconnect();av.rjObs=null}av.chart.remove()}catch(_){}}
  var G=sgCreer(el.querySelector('.sg-c'),el.querySelector('.sg-tip'),D,T,de,a,function(x){
    var t=x.t;
    return '<div><b>'+(t.sens==='L'?'Long':'Short')+' '+t.qty+' '+esc(racine)+'</b> <span class="'+(x.net>=0?'up':'down')+'">'+tvSigne(x.net)+'</span>'
      +'<em>Entrée '+String(t.t0).slice(0,8)+' à '+tvPrix(t.ent)+'</em><em>Sortie '+String(t.t1||'').slice(0,8)+' à '+tvPrix(t.sor)+'</em></div>';
  });
  try{
    var rv={color:'#5A5A61',width:1,style:0,labelBackgroundColor:'#3A3A3C'};
    G.chart.applyOptions({crosshair:{vertLine:rv,horzLine:rv}});
    if(o.statique)G.chart.applyOptions({handleScroll:false,handleScale:false});
  }catch(_){}
  CM.g[cle]=G;
  G.cle=cle; G.T=T; G.de=de; G.a=a; G.el=el; G.g=g;
  try{cmGEnrichir(G)}catch(e){console.error('le graphique publié :',e)}
}
/* ═══ LE RYTHME D'UN REJEU (31 octobre 2026, demande de l'utilisateur : « le replay est trop rapide, le faire plus lent ; le
   problème des chiffres sur le replay, ça le notifie qu'une seule fois, il faut notifier TOUS les trades ») ═══
   Un rejeu ne déroule plus la séance à vitesse constante (une séance de trois heures en 3 ou 10 secondes : les trades
   serrés passaient en un éclair, et les derniers seuls se lisaient). Le temps du rejeu τ (secondes) mène à l'instant de la
   séance u (secondes UTC) par une courbe faite de morceaux droits : les heures creuses passent vite (un écart entre deux
   trades prend de o.gapMin à o.gapMax), et la séance ralentit à chaque trade — son entrée a son temps (o.entree), sa sortie
   le sien (o.sortie), le temps de lire son numéro et son résultat. Aucun trade n'est sauté. Une très longue séance se
   resserre d'abord (les écarts au plus court, puis les temps des trades jusqu'à leurs planchers), puis ne garde que les
   sorties, puis regroupe les sorties par deux, trois… (« Trades 41 à 43 ») : jamais plus de o.max secondes. Une courte
   séance s'étire (ses trajets, pas ses trades) jusqu'à o.min secondes : rien ne défile plus vite qu'avant.
   Il sert aux trois rejeux de la Communauté : le lecteur des Replays (replays.js, CMR_RY), la séance d'une publication du
   Fil (CM_RJ, plus bas) et la séance du jour d'Explorer (explorer.js, EX_UNE_RY). Pas au rejeu de Comparer (rpJouer, piloté
   par le trader) ni à « Ta story » (story.js).
   T : les trades [{e, x, net, k}] (secondes UTC ; k = leur numéro, dans l'ordre des entrées, à partir de 1).
   o : {L, R (la fenêtre de la séance), intro, fin (le trajet de L au premier trade, du dernier à R), croisiere (le trajet
   de toute la fenêtre, s'il était fait d'un seul écart), entree, sortie, gapMin, gapMax, min, max, plancherE, plancherS,
   creep}.
   Rend {D, ev:[{q:'e'|'x', k, ks?, nets?, net, u, tau, b}], u(τ), etat(τ) → {u, j, ev, age, xj}, avecE, mode, grp}. */
function cmRythme(T,o){
  var L=o.L, R=Math.max(o.L,o.R), span=Math.max(1,R-L), ev=[];
  (T||[]).forEach(function(t,i){
    if(!isFinite(t.e))return;
    var k=t.k||i+1, x=isFinite(t.x)?Math.max(t.e,t.x):t.e;
    // un trade d'une seconde ou moins (ou sans durée) n'a que sa sortie
    if(x-t.e>=1)ev.push({q:'e',k:k,u:t.e,net:Number(t.net)||0});
    ev.push({q:'x',k:k,u:x,net:Number(t.net)||0});
  });
  // à la même seconde, une sortie passe avant une entrée (un retournement), puis l'ordre des numéros
  ev.sort(function(a,b){return a.u-b.u||(a.q==='x'?0:1)-(b.q==='x'?0:1)||a.k-b.k});
  var ecart=function(g){return g>0?Math.max(o.gapMin,Math.min(o.gapMax,g*o.croisiere/span)):0};
  var court=function(g){return g>0?o.gapMin:0};
  // be / bx : le temps d'une entrée / d'une sortie ; ga : le temps d'un écart ; grp > 0 : les sorties seules (plus
  // d'entrées), regroupées par paquets de grp (1 = chacune la sienne) ; k : l'allongement des trajets d'une courte séance.
  var plan=function(be,bx,ga,grp,k){
    k=k||1;
    var E;
    if(grp){
      var xs=ev.filter(function(v){return v.q==='x'}); E=[];
      for(var i=0;i<xs.length;i+=grp){
        var g=xs.slice(i,i+grp);
        E.push(g.length>1?{q:'x',k:g[0].k,ks:g.map(function(v){return v.k}),nets:g.map(function(v){return v.net}),
          u:g[g.length-1].u,net:Math.round(g.reduce(function(s,v){return s+v.net},0)*100)/100}:Object.assign({},g[0]));
      }
    }else E=ev.map(function(v){return Object.assign({},v)});
    var tau=0, P=[[0,L]], u=L;
    if(E.length&&E[0].u>L){tau+=o.intro*k;u=E[0].u;P.push([tau,u])}
    E.forEach(function(v,j){
      var nx=E[j+1], b=v.q==='x'?bx:be;
      if(v.u>u){tau+=ga(v.u-u)*k;u=v.u;P.push([tau,u])}
      v.tau=tau; v.b=b;
      // pendant le temps du trade, la séance avance à peine (elle ralentit, elle ne s'arrête pas net)
      if(b>0){tau+=b;u=v.u+Math.min(nx?Math.max(0,nx.u-v.u)*.25:0,span*o.creep);P.push([tau,u])}
    });
    if(R>u){tau+=o.fin*k;P.push([tau,R])}
    return {E:E,P:P,D:tau,grp:grp||0,b:E.reduce(function(s,v){return s+v.b},0)};
  };
  var r=plan(o.entree,o.sortie,ecart,0);
  // une courte séance : ses trajets s'allongent jusqu'à o.min (ses trades gardent leur temps)
  if(o.min&&r.D<o.min&&r.D>r.b)r=plan(o.entree,o.sortie,ecart,0,(o.min-r.b)/(r.D-r.b));
  if(r.D>o.max+1e-6)r=plan(o.entree,o.sortie,court,0);
  if(r.D>o.max+1e-6){
    var sb=r.E.reduce(function(s,v){return s+v.b},0), f=Math.max(0,(o.max-(r.D-sb))/sb);
    r=plan(Math.max(o.plancherE,o.entree*f),Math.max(o.plancherS,o.sortie*f),court,0);
  }
  for(var grp=1;r.D>o.max+1e-6&&grp<=40;grp++){
    var vide=plan(0,0,court,grp), n=vide.E.length||1;
    r=plan(0,Math.max(o.plancherS,Math.min(o.sortie,(o.max-vide.D)/n)),court,grp);
  }
  var P=r.P, E=r.E, xj=[], dx=-1, avecE={};
  E.forEach(function(v,j){if(v.q==='x')dx=j;else avecE[v.k]=1;xj.push(dx)});
  var uDe=function(t){
    if(!(t>0))return P[0][1]; if(t>=r.D)return P[P.length-1][1];
    var a=0,b=P.length-1; while(b-a>1){var m=(a+b)>>1;if(P[m][0]<=t)a=m;else b=m}
    var p=P[a],q=P[b]; return q[0]>p[0]?p[1]+(q[1]-p[1])*(t-p[0])/(q[0]-p[0]):q[1];
  };
  var etat=function(t){
    var a=-1,lo=0,hi=E.length-1; while(lo<=hi){var m=(lo+hi)>>1;if(E[m].tau<=t){a=m;lo=m+1}else hi=m-1}
    return {u:uDe(t),j:a,ev:a>=0?E[a]:null,age:a>=0?t-E[a].tau:0,xj:a>=0?xj[a]:-1};
  };
  return {D:r.D,ev:E,u:uDe,etat:etat,avecE:avecE,grp:r.grp,mode:!r.grp?'complet':r.grp>1?'groupes':'sorties'};
}
// Le ton d'un résultat (jamais les classes globales pos / neg, en !important) : vert, rouge, orange à zéro.
function cmRjTon(v){return v>0?'hausse':v<0?'baisse':'egal'}
// Des trades regroupés (une très longue séance) : « Trades 41 et 42 », « Trades 41 à 43 », sinon « Trades 41, 43 et 44 ».
function cmRjGroupe(ks){
  ks=(ks||[]).slice().sort(function(a,b){return a-b});
  if(ks.length<2)return 'Trade '+(ks[0]||'');
  if(ks.length===2)return 'Trades '+ks[0]+' et '+ks[1];
  var suite=ks.every(function(k,i){return !i||k===ks[i-1]+1});
  return 'Trades '+(suite?ks[0]+' à '+ks[ks.length-1]:ks.slice(0,-1).join(', ')+' et '+ks[ks.length-1]);
}

/* ═══ LA SÉANCE QUI SE REJOUE (23 octobre 2026 : « fais-moi un truc meilleur avec un effet wow » ; au rythme de ses trades
   depuis le 31 octobre 2026, voir « LE RYTHME D'UN REJEU ») ═══
   Comme le survol d'un parcours sur Strava ou le tracé d'une appli de Bourse : quand la publication paraît, sa séance se
   rejoue une fois, au rythme de ses trades (3 à 20 s) — les bougies se posent de gauche à droite derrière une tête de
   lecture et son heure, chaque trade entre puis sort à son heure (la séance ralentit pour lui), la courbe du P&L de la
   séance (sous les bougies) monte ou descend marche après marche, et le net, en grand, compte avec elle ; à côté, le récit
   dit chaque entrée et chaque sortie, ré-animé à chaque trade, et la bulle du résultat se pose sur le graphique à la sortie
   du trade. Le rejeu attend quand la publication sort de l'écran, quand une fenêtre passe par-dessus et quand la souris lit
   le graphique ; une publication redessinée reprend là où elle en était. Ensuite, comme dans l'appli Bourse, la souris (ou
   le doigt) sur le graphique fait lire le P&L à cet instant, et « Rejouer » (dans l'en-tête ; dans la vue en grand, sous
   l'en-tête) la relance. Une fois par publication et par visite (CM.rjVus : l'instant du rejeu en cours, puis 'fin'). Rien
   en mouvement réduit : la séance posée telle quelle. Les échelles restent figées pendant le rejeu : rien ne bouge que ce
   qui arrive. */
// Les réglages du Fil (à valider avec l'utilisateur) : de 3 à 20 s ; une entrée 0,22 s, une sortie 0,75 s ; le récit et
// la bulle restent 2,2 s après la fin.
// Le Fil au rythme d'avant le 31 octobre (demande de l'utilisateur, 2 novembre 2026 : « reviens à avant quand ça allait plus
// vite, j'aimais bien ») : 2,9 s, et 0,12 s de plus par trade au-delà du sixième, 4,2 s au plus (cmGRjDuree) ; chaque trade
// garde sa notification, en plus bref.
var CM_RJ={intro:.3,fin:.3,croisiere:1.6,entree:.1,sortie:.28,gapMin:.03,gapMax:.4,min:2.9,max:4.2,parTrade:.12,plancherE:.04,plancherS:.12,creep:.003,reste:1.6};
function cmGRjDuree(n){return Math.min(CM_RJ.max,CM_RJ.min+Math.max(0,n-6)*CM_RJ.parTrade)}
CM.rjVus=CM.rjVus||{};
function cmGHM(G,u){return new Date((u+G.off)*1000).toISOString().slice(11,16)}
// L'heure (Paris) d'un instant UTC en secondes, et l'index de la dernière bougie commencée à cet instant.
function cmGIdx(G,u){
  var d=u+G.off, B=G.barres, lo=0, hi=B.length-1, k=-1;
  while(lo<=hi){var m=(lo+hi)>>1;if(B[m].time<=d){k=m;lo=m+1}else hi=m-1}
  return k;
}
// Le réalisé de la séance à l'instant u (les trades sortis), et combien sont sortis.
function cmGCum(G,u){
  var c=0,n=0; G.X.forEach(function(x){if(x.x<=u){c+=x.net;n++}});
  return {v:Math.round(c*100)/100,n:n};
}
function cmGEnrichir(G){
  var el=G.el, carte=el.closest('.cm-g,.cm-gv-c');
  G.X=G.T.slice().sort(function(a,b){return a.x-b.x});
  // La courbe du P&L de la séance, sous les bougies : pour chaque bougie, le réalisé des trades sortis avant sa fin ; elle
  // part de la bougie du premier trade sorti. Le vert au-dessus de zéro, le rouge en dessous (une série « baseline »,
  // coupée exactement à zéro), un trait plein, sans aire.
  var j=0, cum=0, lo=0, hi=0;
  G.eqD=[];
  G.barres.forEach(function(b,i){
    var fin=b.time-G.off+G.pas;
    while(j<G.X.length&&G.X[j].x<fin){cum+=G.X[j].net;j++}
    if(j>0){var v=Math.round(cum*100)/100;G.eqD.push({time:b.time,value:v,i:i});lo=Math.min(lo,v);hi=Math.max(hi,v)}
  });
  if(G.eqD.length&&G.chart.addBaselineSeries){
    var vide='rgba(0,0,0,0)', marge=Math.max(1,(hi-lo)*.08);
    G.eq=G.chart.addBaselineSeries({priceScaleId:'cmeq',baseValue:{type:'price',price:0},lineWidth:2,lineType:1,
      topLineColor:'#30D158',bottomLineColor:'#FF453A',topFillColor1:vide,topFillColor2:vide,bottomFillColor1:vide,bottomFillColor2:vide,
      priceLineVisible:false,lastValueVisible:false,crosshairMarkerRadius:3.5,crosshairMarkerBorderColor:'#141416',
      autoscaleInfoProvider:function(){return {priceRange:{minValue:lo-marge,maxValue:hi+marge}}}});
    G.eq.setData(G.eqD.map(function(d){return {time:d.time,value:d.value}}));
    G.eq.createPriceLine({price:0,color:'#3A3A3C',lineWidth:1,lineStyle:0,axisLabelVisible:false});
    G.chart.priceScale('cmeq').applyOptions({scaleMargins:{top:.78,bottom:.04}});
    G.chart.priceScale('right').applyOptions({scaleMargins:{top:.07,bottom:.28}});
    // Les prix de l'axe ne s'écrivent pas à côté de la courbe du P&L (bug du 2 novembre 2026 : « 29350 », « 29300 » en face
    // d'elle) : sous la plus basse bougie, l'étiquette reste vide.
    try{
      var bas=Infinity, haut=-Infinity; G.barres.forEach(function(b){bas=Math.min(bas,b.low);haut=Math.max(haut,b.high)});
      var pf=G.serie.options().priceFormat||{}, dec=pf.precision!=null?pf.precision:2, seuil=bas-(haut-bas)*.03;
      if(isFinite(bas))G.serie.applyOptions({priceFormat:{type:'custom',minMove:pf.minMove||.25,
        formatter:function(v){return v<seuil?'':Number(v).toFixed(dec)}}});
    }catch(_){}
    el.classList.add('a-eq');
  }
  // Les bougies qui ne sont pas encore « arrivées » restent dans les données, transparentes : l'échelle du temps et celle des
  // prix ne bougent pas pendant le rejeu (rien ne bouge que ce qui arrive).
  var nu='rgba(0,0,0,0)';
  G.vides=G.barres.map(function(b){return {time:b.time,open:b.open,high:b.high,low:b.low,close:b.close,color:nu,borderColor:nu,wickColor:nu}});
  // Le cadrage du graphique (celui que pose sgCreer) : le rejeu le balaie de gauche à droite.
  var cale=function(t){return Math.floor((t+G.off)/G.pas)*G.pas}, M=Math.max(8,Math.round((G.a-G.de)/G.pas*.4));
  G.L=Math.min(G.de,cale(G.de)-G.pas*M-G.off); G.R=Math.max(G.a,cale(G.a)+G.pas*M-G.off);
  G.statique=!G.el.closest('#cm-gv');
  // La tête de lecture : un filet et l'heure, seulement pendant le rejeu.
  G.tete=cmGTete(G); G.serie.attachPrimitive(G.tete);
  // Lire le P&L à un instant, comme dans l'appli Bourse.
  G.chart.subscribeCrosshairMove(function(p){cmGScrub(G,p)});
  // La souris sur le graphique pendant un rejeu : le rejeu attend (le survol lit le P&L), et reprend quand elle part. Seulement
  // une souris qui bouge : une page qui défile sous une souris immobile ne l'arrête pas.
  // (un graphique remonté sur la même place — une autre unité de temps — reprend ces gestes pour lui)
  if(el._cmgSv){el.removeEventListener('pointermove',el._cmgSv[0]);el.removeEventListener('pointerleave',el._cmgSv[1])}
  el._cmgSv=[function(e){if(e.pointerType==='mouse'&&(e.movementX||e.movementY))G.rjSurvol=true},
    function(e){if(e.pointerType!=='mouse')return;G.rjSurvol=false;
      // pendant un rejeu, la boucle redessine son état à l'image suivante (le net de l'instant, le récit du trade)
      if(G.rj&&G.rj.en)G.scrub=false}];
  el.addEventListener('pointermove',el._cmgSv[0]); el.addEventListener('pointerleave',el._cmgSv[1]);
  el._cmG=G;
  if(carte)carte.classList.add('rj-ok');
  // La séance se rejoue une fois, quand elle paraît (pas dans la vue en grand : on l'y relance d'un geste). Une publication
  // redessinée pendant son rejeu (CM.rjVus garde son instant) reprend là où elle en était.
  var vu=CM.rjVus[G.cle], auto=!/^gv:/.test(G.cle)&&!cmCalme()&&vu!=='fin';
  if(!auto)return;
  var depuis=typeof vu==='number'&&isFinite(vu)?vu:0;
  CM.rjVus[G.cle]=depuis;
  cmGRjPreparer(G);
  if(!('IntersectionObserver' in window)){cmGRejouer(G,depuis);return}
  var ob=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting&&en.intersectionRatio>=.5){ob.disconnect();G.rjObs=null;if(G.el.isConnected)cmGRejouer(G,depuis)}})},{threshold:[.5,.75]});
  G.rjObs=ob; ob.observe(el);
}
// La tête de lecture et la bulle du résultat : une primitive de la série des bougies (un filet gris plein et l'heure dans
// une capsule ; la bulle « +$12 » posée à la sortie du dernier trade sorti, au prix de sa sortie, pleine au ton du
// résultat — le texte blanc, jamais du noir sur du vert —, à l'écart de la capsule de l'heure et au-dessus de la courbe
// du P&L).
function cmGTete(G){
  var ch=null, se=null, maj=null, u=null, bu=null;
  // l'abscisse d'un instant : sa bougie, puis la part écoulée de la bougie (comme sgTradesPrimitive)
  var xDe=function(t){
    var k=cmGIdx(G,t); if(k<0||!ch)return null;
    var ts=ch.timeScale(), x0=ts.logicalToCoordinate(k); if(x0==null)return null;
    var fr=Math.max(0,Math.min(1,(t+G.off-G.barres[k].time)/G.pas));
    return x0+(fr-.5)*ts.options().barSpacing;
  };
  var rendu={draw:function(target){
    if(!ch||(u==null&&!bu))return;
    target.useMediaCoordinateSpace(function(o){
      var c=o.context, W=o.mediaSize.width, H=o.mediaSize.height, clair=typeof jdClair==='function'&&jdClair();
      var F='-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,sans-serif';
      var x=u!=null?xDe(u):null;
      if(x!=null){
        c.save();
        c.fillStyle='#8E8E93'; c.fillRect(Math.round(x)-.5,0,1,H);
        var txt=cmGHM(G,u); c.font='600 11px '+F;
        var w=Math.ceil(c.measureText(txt).width)+14, bx=Math.max(2,Math.min(W-w-2,x-w/2)), by=6, bh=20;
        // La capsule de l'heure, au gris d'Apple (le gris 5 en mode clair : un canevas n'a pas de jumelle claire).
        c.fillStyle=clair?'#E5E5EA':'#3A3A3C'; c.beginPath();
        if(c.roundRect)c.roundRect(bx,by,w,bh,10);else c.rect(bx,by,w,bh);
        c.fill(); c.fillStyle=clair?'#1D1D1F':'#FFFFFF'; c.textBaseline='middle'; c.fillText(txt,bx+7,by+bh/2+.5);
        c.restore();
      }
      var xb=bu&&se?xDe(bu.u):null, yb=xb!=null?se.priceToCoordinate(bu.p):null;
      if(xb!=null&&yb!=null&&bu.a>0){
        c.save(); c.globalAlpha=Math.min(1,bu.a); c.font='700 12px '+F;
        var bw=Math.ceil(c.measureText(bu.txt).width)+16, bh2=22, px=xb+9, py=yb-bh2-8;
        if(px+bw>W-2)px=xb-9-bw;
        px=Math.max(2,px);
        if(py<32)py=yb+10;
        // sous la capsule de l'heure (de 6 à 26 px), au-dessus de la courbe du P&L (les bougies s'arrêtent à 72 %)
        py=Math.max(32,Math.min(H*.72-bh2,py));
        // en clair, les variantes accessibles d'Apple : le blanc y garde un contraste de 4,5:1
        c.fillStyle=bu.v>0?(clair?'#248A3D':'#30D158'):bu.v<0?(clair?'#D70015':'#FF453A'):(clair?'#C93400':'#FF9F43');
        c.beginPath(); if(c.roundRect)c.roundRect(px,py,bw,bh2,11);else c.rect(px,py,bw,bh2); c.fill();
        c.fillStyle='#FFFFFF'; c.textBaseline='middle'; c.fillText(bu.txt,px+8,py+bh2/2+.5);
        c.restore();
      }
    });
  }};
  return {attached:function(p){ch=p.chart;se=p.series;maj=p.requestUpdate},detached:function(){ch=null;se=null;maj=null},
    paneViews:function(){return [{zOrder:function(){return 'top'},renderer:function(){return rendu}}]},
    poser:function(v){if(v!==u){u=v;if(maj)try{maj()}catch(_){}}},
    // la bulle : {u (la sortie), p (son prix), txt, v (le résultat), a (son opacité), k (le trade)} ; null la retire
    bulle:function(b){
      // (un graphique retiré entre-temps ne se redessine plus : la bibliothèque le dit « disposed »)
      if(!b){if(bu){bu=null;if(maj)try{maj()}catch(_){}}return}
      var a=Math.round(Math.max(0,Math.min(1,b.a))*100)/100;
      if(bu&&bu.u===b.u&&bu.p===b.p&&bu.txt===b.txt&&bu.v===b.v&&bu.a===a&&bu.k===b.k)return;
      bu={u:b.u,p:b.p,txt:String(b.txt),v:Number(b.v)||0,a:a,k:b.k}; if(maj)try{maj()}catch(_){}
    },
    bulleEtat:function(){return bu?Object.assign({},bu):null}};
}
// Le net et le récit, au-dessus du graphique (dans la vue en grand, dans son en-tête).
function cmGNetEl(G){var c=G.el.closest('.cm-g,.cm-gv-c');return c?{n:c.querySelector('.cm-g-net,.cm-gv-net'),m:c.querySelector('.cm-g-mo')}:{}}
function cmGNetPoser(G,v,cls){
  var N=cmGNetEl(G); if(!N.n)return;
  var s=tvSigne(v); if(N.n.textContent!==s)N.n.textContent=s;
  N.n.classList.toggle('pos',cls==='pos');N.n.classList.toggle('neg',cls==='neg');N.n.classList.toggle('nul',cls==='nul');
}
// Le récit (31 octobre 2026 : « ça le notifie qu'une seule fois, il faut notifier TOUS les trades ») : chaque événement — une
// entrée, une sortie, des trades regroupés — pose un nœud neuf, dont l'animation joue donc à chaque trade ; le même événement
// ne change que son texte. Le survol l'appelle sans clé (« à 10:15 après 2 trades » : le texte suit la souris sans rejouer).
function cmGRecit(G,html,cle){
  var N=cmGNetEl(G); if(!N.m)return;
  // toggle et non add / remove : appelé à chaque image, il ne réécrit pas la classe quand rien ne change
  if(!html){if(N.m._k!=null||N.m.firstChild)N.m.innerHTML='';N.m._k=null;N.m._h=null;N.m.classList.toggle('on',false);return}
  cle=String(cle||'s');
  if(cle!==N.m._k){N.m.innerHTML='<span class="cm-g-ev '+cle.charAt(0)+'">'+html+'</span>';N.m._k=cle;N.m._h=html}
  else if(N.m._h!==html){var s=N.m.firstElementChild;if(s)s.innerHTML=html;else N.m.innerHTML='<span class="cm-g-ev '+cle.charAt(0)+'">'+html+'</span>';N.m._h=html}
  N.m.classList.toggle('on',true);
}
// Ce qui passe par-dessus une publication du Fil (une autre publication en grand, la vue en grand d'un graphique, le lecteur
// des Replays, une story, une feuille, la visionneuse, une alerte) : son rejeu attend.
function cmGCouvert(G){
  var L=document.querySelectorAll('#cm-pv.on,#cm-gv.on,#cm-rl.on,#sf-story.on,.cm-ov.on,#soc-lb.on,#sf-prof.on,.jda-ov');
  for(var i=0;i<L.length;i++)if(!L[i].contains(G.el))return true;
  return false;
}
// La notification de chaque trade : le récit (« 10:10 Trade 3 sur 7 · entrée long 1 », puis « 10:13 Trade 3 sur 7 · +$12.00 »)
// et la bulle du résultat, posée à la sortie et gardée jusqu'à la sortie suivante.
function cmGRjNotifier(G,E,n){
  var R=G.rj, P=R&&R.P, v=E&&E.ev; if(!P)return;
  if(!v){cmGRecit(G,'');G.tete.bulle(null);return}
  var ks=v.ks||[v.k], t=G.T[ks[ks.length-1]-1]; if(!t)return;
  var lib=v.ks?cmRjGroupe(v.ks):'Trade '+v.k+' sur '+n, cle=(v.ks?'g':v.q)+v.k;
  if(v.q==='e')cmGRecit(G,'<em>'+cmGHM(G,t.e)+'</em> '+lib+' · entrée '+(t.t.sens==='S'?'short':'long')+' '+(Number(t.t.qty)||1),cle);
  else cmGRecit(G,'<em>'+cmGHM(G,t.x)+'</em> '+lib+' · <b class="'+cmRjTon(v.net)+'">'+tvSigne(v.net)+'</b>',cle);
  if(G.rjVus&&G.rjVus[G.rjVus.length-1]!==cle)G.rjVus.push(cle);
  var xe=E.xj>=0?P.ev[E.xj]:null;
  if(!xe){G.tete.bulle(null);return}
  var xk=xe.ks||[xe.k], tx=G.T[xk[xk.length-1]-1]; if(!tx)return;
  G.tete.bulle({u:tx.x,p:tx.t.sor,txt:cmCourt(xe.net),v:xe.net,a:Math.min(1,Math.max(0,(R.tau-xe.tau)/.18)),k:xe.k});
  if(G.rjBulles&&G.rjBulles[G.rjBulles.length-1]!==xe.k)G.rjBulles.push(xe.k);
}
// La séance jusqu'à l'instant u (secondes UTC ; null = toute la séance) : bougies et courbe posées, trades déjà entrés,
// cadrage gardé.
function cmGRjMontrer(G,u){
  var n=u==null?G.barres.length:Math.max(0,cmGIdx(G,u)+1);
  if(n!==G.rjN){
    G.serie.setData(n>=G.barres.length?G.barres:G.barres.slice(0,n).concat(G.vides.slice(n)));
    if(G.eq)G.eq.setData(G.eqD.filter(function(d){return d.i<n}).map(function(d){return {time:d.time,value:d.value}}));
    G.rjN=n;
  }
  if(G.eq&&u!=null){var dern=G.eqD.filter(function(d){return d.i<n}).pop();if(dern&&dern.i===n-1){var c=cmGCum(G,u).v;if(c!==G.rjEq){G.rjEq=c;try{G.eq.update({time:dern.time,value:c})}catch(_){}}}}
  G.prim.rejeu(u);
  G.tete.poser(u);
}
function cmGRjPreparer(G){
  cmGRjArret(G);
  G.rj={raf:0,aff:0,en:false};
  G.rjN=-1; G.rjEq=null;
  var carte=G.el.closest('.cm-g,.cm-gv-c'); if(carte){carte.classList.add('rj-att');carte.classList.remove('rj-fin')}
  cmGRjMontrer(G,G.L);
  cmGNetPoser(G,0,'nul'); cmGRecit(G,''); if(G.tete)G.tete.bulle(null);
}
// Arrête un rejeu en cours (sa boucle et le guet de l'écran), sans rien redessiner.
function cmGRjArret(G){
  if(!G)return;
  if(G.rj){if(G.rj.raf)cancelAnimationFrame(G.rj.raf);G.rj.raf=0;G.rj.en=false}
  if(G.rjIO){try{G.rjIO.disconnect()}catch(_){}G.rjIO=null}
}
// La séance se rejoue depuis l'instant « depuis » du rejeu (0 : le début ; une publication redessinée reprend où elle en
// était), au rythme de ses trades (cmRythme, CM_RJ). Le temps n'avance que si la publication est à l'écran (un quart au
// moins), que l'onglet est au premier plan, que rien ne passe par-dessus et que la souris ne lit pas le graphique.
function cmGRejouer(G,depuis){
  if(!G||!G.el||!G.el.isConnected)return;
  if(!G.statique){
    // Dans la vue en grand, on a pu zoomer : le rejeu balaie ce qui est à l'écran.
    var vr=G.chart.timeScale().getVisibleRange();
    if(vr){G.L=Math.min(G.de,Number(vr.from)-G.off);G.R=Math.max(G.a,Number(vr.to)-G.off)}
  }
  cmGRjPreparer(G);
  var n=G.T.length, P=cmRythme(G.T.map(function(x,i){return {e:x.e,x:x.x,net:x.net,k:i+1}}),Object.assign({L:G.L,R:G.R},CM_RJ,{min:cmGRjDuree(G.T.length),max:cmGRjDuree(G.T.length)}));
  var R=G.rj; R.P=P; R.tau=Math.max(0,Math.min(P.D,Number(depuis)||0)); R.der=0; R.en=true; R.no=(G.rjNo=(G.rjNo||0)+1);
  // le rejeu prend l'affichage (un survol d'avant ne compte plus)
  G.scrub=false;
  // les journaux des tests : chaque événement montré (e1, x1… ; g41 pour des trades regroupés), chaque bulle posée
  G.rjVus=[]; G.rjBulles=[];
  var carte=G.el.closest('.cm-g,.cm-gv-c'); if(carte)carte.classList.add('rj-joue');
  // hors de l'écran (moins d'un quart visible), le rejeu attend ; la boucle s'arrête et reprend quand il revient
  G.rjVu=true;
  if('IntersectionObserver' in window){
    G.rjIO=new IntersectionObserver(function(es){es.forEach(function(en){
      G.rjVu=en.isIntersecting&&en.intersectionRatio>=.25;
      if(G.rjVu&&R===G.rj&&R.en&&!R.raf&&G.el.isConnected){R.der=0;R.raf=requestAnimationFrame(pas)}
    })},{threshold:[0,.25]});
    G.rjIO.observe(G.el);
  }
  var image=function(){
    var E=P.etat(R.tau);
    cmGRjMontrer(G,E.u);
    // Le net compte vers le réalisé de l'instant (il roule, il ne saute pas).
    var C=cmGCum(G,E.u);
    R.aff+=(C.v-R.aff)*.2; if(Math.abs(C.v-R.aff)<.5)R.aff=C.v;
    cmGNetPoser(G,Math.round(R.aff*100)/100,C.n?(R.aff>0?'pos':R.aff<0?'neg':'nul'):'nul');
    cmGRjNotifier(G,E,n);
    CM.rjVus[G.cle]=R.tau;
  };
  var pas=function(now){
    R.raf=0;
    if(R!==G.rj||!R.en)return;
    if(!G.el.isConnected){cmGRjArret(G);return}
    if(!G.rjVu){R.der=0;return}
    var dt=R.der?Math.min(.25,Math.max(0,(now-R.der)/1000)):0; R.der=now;
    if(!G.rjSurvol&&!document.hidden&&!cmGCouvert(G))R.tau=Math.min(P.D,R.tau+dt);
    // sous la souris, le survol lit le P&L : le rejeu ne redessine rien
    if(!G.rjSurvol)image();
    if(R.tau<P.D){R.raf=requestAnimationFrame(pas);return}
    cmGRjFinir(G);
  };
  image();
  R.raf=requestAnimationFrame(pas);
}
function cmGRjFinir(G){
  cmGRjArret(G);
  CM.rjVus[G.cle]='fin';
  G.rjN=-1; cmGRjMontrer(G,null); G.tete.poser(null);
  var fin=cmGStats(G.g).net;
  if(!G.scrub)cmGNetPoser(G,fin,fin>=0?'pos':'neg');
  var carte=G.el.closest('.cm-g,.cm-gv-c');
  if(carte){carte.classList.remove('rj-att','rj-joue');carte.classList.add('rj-fin')}
  // le récit du dernier trade et sa bulle restent un instant, puis s'effacent (sauf si un autre rejeu a commencé)
  var no=G.rjNo;
  setTimeout(function(){
    // pas un graphique retiré entre-temps (le Fil redessiné, la vue en grand fermée), ni un rejeu qui a repris
    if(!G.el.isConnected||CM.g[G.cle]!==G||G.rjNo!==no||(G.rj&&G.rj.en))return;
    G.tete.bulle(null);
    if(!G.scrub)cmGRecit(G,'');
  },CM_RJ.reste*1000);
}
function cmGRejouerBtn(b){
  var c=b.closest('.cm-g,.cm-gv-c'), el=c&&c.querySelector('.sg[data-cmg]'), G=el&&el._cmG; if(!G)return;
  if(G.rjObs){G.rjObs.disconnect();G.rjObs=null}
  cmGRejouer(G,0);
}
// La souris (ou le doigt) sur le graphique : le P&L de la séance à cet instant, comme l'appli Bourse ; en partant, le net.
// Pendant un rejeu, seulement sous la souris (le rejeu attend) ; quand elle part, la boucle reprend son dessin.
function cmGScrub(G,p){
  if(!G.el.isConnected||(G.rj&&G.rj.en&&!G.rjSurvol))return;
  if(!p||p.time==null||!p.point){
    if(G.scrub){G.scrub=false;if(G.rj&&G.rj.en)return;var f=cmGStats(G.g).net;cmGNetPoser(G,f,f>=0?'pos':'neg');cmGRecit(G,'')}
    return;
  }
  var u=Number(p.time)-G.off+G.pas, C=cmGCum(G,u);
  G.scrub=true;
  cmGNetPoser(G,C.v,C.n?(C.v>0?'pos':C.v<0?'neg':'nul'):'nul');
  cmGRecit(G,'<em>à '+cmGHM(G,Number(p.time)-G.off)+'</em> '+(C.n?'après '+cmPl(C.n,'trade'):'avant le premier trade'));
}
/* Sans bougies (contrat inconnu, source muette) : la courbe de la séance, et la raison. */
function cmGRepli(el,g,msg){
  var S=cmGStats(g), z=el.querySelector('.sg-zone');
  if(z)z.innerHTML='<div class="cm-g-rp">'+sfCourbe(S.pts,null,{h:Math.max(120,z.clientHeight||200)})+'</div>';
  sgEtat(el,(msg?msg+' : ':'')+'la courbe de la séance','info');
}
function cmGOuvrir(pid){
  var p=socPost(pid), E=p&&cmEnv(p), g=E&&E.g; if(!g)return;
  var nom=p.pseudo||sf.noms[p.uid]||'Trader', S=cmGStats(g), up=S.net>=0, cle='gv:'+pid, titre=E.s&&E.s.titre?E.s.titre:'Séance du '+cmDateC(g.iso);
  CM.gvRetour=document.activeElement;
  var tf=CM.gTf[cle]||sgTfDefaut(g.iso);
  var el=sfCalque('cm-gv'); el.className='cm-gv on'; el.setAttribute('data-casse','non');
  el.innerHTML='<div class="cm-gv-fond" onclick="cmGFermer()"></div>'
    +'<div class="cm-gv-c" role="dialog" aria-modal="true" aria-labelledby="cm-gv-t" tabindex="-1" data-montant="seance">'
      +'<header class="cm-gv-h">'+cmAv(p.uid,nom,'s',false)
        +'<div class="cm-gv-ti"><b id="cm-gv-t">'+esc(titre)+' · '+esc(nom)+'</b><span>'+esc(tvJourTxt(g.iso))+' · '+esc(g.sym||'—')+(g.cpt?' · '+esc(g.cpt):'')+'</span></div>'
        +'<span class="cm-g-mo" aria-hidden="true"></span><b class="cm-net cm-gv-net '+(up?'pos':'neg')+'">'+tvSigne(S.net)+'</b>'
        +'<button type="button" class="cm-rond" onclick="cmGFermer()" aria-label="Fermer">'+cmI('croix')+'</button></header>'
      +'<div class="cm-gv-bar"><button type="button" class="cm-btn cm-gv-rj" onclick="cmGRejouerBtn(this)">'+cmI('rejouer')+'Rejouer la séance</button>'
        +'<div class="cm-seg cm-gv-tfs" role="radiogroup" aria-label="Unité de temps">'+SG_TF.map(function(x){var on=x[0]===tf;
          return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" onclick="cmGUnite(\''+esc(pid)+'\',\''+x[0]+'\')">'+x[2]+'</button>'}).join('')+'</div>'
        +'<div class="cm-gv-k"><span><b>'+S.n+'</b> trade'+(S.n>1?'s':'')+'</span>'+(S.win!=null?'<span>Réussite <b>'+S.win+' %</b></span>':'')+(S.L.length?'<span>Durée <b>'+sfDuree(S.d1-S.d0)+'</b></span>':'')
          +(S.best!=null?'<span>Meilleur <b class="'+tvCls(S.best)+'">'+tvSigne(S.best)+'</b></span><span>Pire <b class="'+tvCls(S.pire)+'">'+tvSigne(S.pire)+'</b></span>':'')+'</div></div>'
      +'<div class="sg sg-com cm-gv-sg" data-cmg="'+esc(pid)+'" data-cmgk="'+esc(cle)+'" data-casse="non"><div class="sg-zone"><div class="sg-c"></div><div class="sg-tip" aria-hidden="true"></div><span class="cm-g-bl" aria-hidden="true">P&amp;L de la séance</span></div><span class="sg-etat"></span></div>'
      +'<div class="cm-gv-l" role="table" aria-label="Les trades de la séance"><div class="cm-gv-lh" role="row"><span role="columnheader">Heure</span><span role="columnheader">Sens</span><span role="columnheader">Entrée → sortie</span><span role="columnheader">Net</span></div>'
        +S.L.map(function(t){return '<div class="cm-gv-li" role="row"><span role="cell">'+esc(String(t.t0).slice(0,5))+'</span><span role="cell"><em class="cm-sens">'+(t.sens==='S'?'Short':'Long')+' '+t.qty+'</em></span><span role="cell">'+tvPrix(t.ent)+' → '+tvPrix(t.sor)+'</span><span role="cell"><b class="'+tvCls(t.net)+'">'+tvSigne(t.net)+'</b></span></div>'}).join('')+'</div>'
      +'<p class="cm-gv-p">Heure de Paris · contrat continu '+esc(g.sym||'—')+(S.partiel?' · les '+S.L.length+' premiers trades sur '+S.n:'')+' · graphique Minotor</p>'
    +'</div>';
  document.documentElement.classList.add('sf-bloque');
  document.removeEventListener('keydown',cmGTouche,true); document.addEventListener('keydown',cmGTouche,true);
  requestAnimationFrame(function(){var c=el.querySelector('.cm-gv-c');if(c)c.focus({preventScroll:true})});
  cmGMonter(el.querySelector('.sg[data-cmg]'),g,cle,{});
}
function cmGUnite(pid,tf){
  var cle='gv:'+pid; CM.gTf[cle]=tf;
  var el=document.getElementById('cm-gv'); if(!el)return;
  el.querySelectorAll('.cm-gv-tfs button').forEach(function(b){var on=b.textContent===tf;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});
  var p=socPost(pid), g=p&&cmEnv(p).g; if(g)cmGMonter(el.querySelector('.sg[data-cmg]'),g,cle,{});
}
function cmGTouche(e){
  var el=document.getElementById('cm-gv'); if(!el||!el.classList.contains('on'))return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cmGFermer();return}
  if(e.key==='Tab'){
    var f=[].slice.call(el.querySelectorAll('button,a[href]')).filter(function(x){return x.offsetParent});
    if(!f.length)return;
    var i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}
  }
}
function cmGFermer(){
  var el=document.getElementById('cm-gv'); if(!el)return;
  el.classList.remove('on');
  Object.keys(CM.g).forEach(function(k){if(k.indexOf('gv:')===0){try{var G=CM.g[k];cmGRjArret(G);G.chart.remove()}catch(_){}delete CM.g[k]}});
  el.innerHTML='';
  if(!document.querySelector('#cm-pv.on,#sf-prof.on,#sf-story.on'))document.documentElement.classList.remove('sf-bloque');
  document.removeEventListener('keydown',cmGTouche,true);
  var r=CM.gvRetour; CM.gvRetour=null; if(r&&r.isConnected&&r.focus)try{r.focus({preventScroll:true})}catch(_){}
}

/* ═══ LES PAYOUTS, LES CHALLENGES, LES ANNONCES : CE QUE LA PUBLICATION MONTRE ═══ */
function cmPayBandeHTML(E){
  var x=E.pay||E.chal; if(!x)return '';
  var pay=!!E.pay;
  return '<div class="cm-pb" data-montant="payout" data-carre>'
    +'<span class="cm-pb-lg">'+(fLogo(x.f)||cmI(pay?'payout':'check'))+'</span>'
    +'<div class="cm-pb-t"><b>'+(pay?'Payout':'Challenge validé')+(x.f?' · '+esc(x.f):'')+'</b><span>'+esc([x.c,cmDateC(x.d),!pay&&x.se?cmPl(x.se,'séance'):''].filter(Boolean).join(' · '))+'</span></div>'
    +(x.v?'<b class="cm-pb-v pos">'+(pay?cmUsd(x.v):tvSigne(x.v))+'</b>':'')
    +(pay?(x.cert?'<em class="cm-cert ok" data-tip="Le certificat de la prop firm est rangé dans son coffre-fort">'+cmI('certif')+'Certifié</em>':'<em class="cm-cert" data-tip="Ce payout n’a pas son certificat : il ne compte pas dans le classement">Sans certificat</em>'):'')
  +'</div>';
}
function cmImpact(i){return {High:'impact fort',Medium:'impact moyen',Low:'impact faible',Holiday:'férié'}[i]||''}
function cmJourHeure(j,h){
  var d=new Date(String(j||'')+'T12:00:00'), auj=todayISO();
  var jl=j===auj?'Aujourd’hui':isNaN(d)?'':d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'short'}).replace('.','');
  return (jl?jl.charAt(0).toUpperCase()+jl.slice(1):'')+(h?' à '+h:'');
}
// Le sens d'une news suit la règle du Mode Trading (outils/trading/news-affiche.js, 31 octobre 2026) : là où la lecture de Minotor
// n'a pas été mesurée assez sûre (propos de la Fed, résultats, commerce, géopolitique…), « Non tranché » plutôt qu'un sens qui
// peut être faux. Une publication garde le sens écrit au moment où elle a été publiée.
function cmVerdictDe(A){
  if(!A)return 'neutre';
  if(typeof mtNxAIncertain==='function'){try{if(mtNxAIncertain(A))return 'inc'}catch(e){}}
  return A.verdict||'neutre';
}
function cmVerdictHTML(v,court){
  var V=v==='inc'&&typeof MT_NX_A==='object'&&MT_NX_A?{n:'Non tranché',c:'Non tranché',cls:'inc',g:MT_NX_A.glyphe}
    :(typeof MT_NX_V==='object'&&MT_NX_V&&MT_NX_V[v])||{n:'Neutre',c:'Neutre',cls:'neu',g:'<circle cx="6" cy="6" r="3.4"/>'};
  return '<span class="cm-ev-p '+V.cls+(court?' court':'')+'"'+(court?' data-tip="Pour le Nasdaq : '+esc(V.n.toLowerCase())+'"':'')+'><svg viewBox="0 0 12 12" aria-hidden="true">'+V.g+'</svg>'
    +(court?'<span class="cm-sr">Pour le Nasdaq : </span><span>'+esc(V.c||V.n)+'</span>':'<span>Pour le Nasdaq : '+esc(V.n.toLowerCase())+'</span>')+'</span>';
}
function cmEvHTML(ev,o){
  // Une annonce (ou une news), en affiche : la ligne de tête en petites capitales (un point orange quand l'impact est
  // fort), le titre en grand, le jour et l'heure, prévu et précédent, le verdict pour le Nasdaq.
  o=o||{};
  if(!ev)return '';
  var titre=ev.fr||ev.t||'', news=ev.k==='news', fort=news?!!ev.urg:ev.imp==='High';
  var sur=news?(ev.urg?'News · urgent':'News'):'Annonce'+(ev.pays?' · '+esc(ev.pays):'')+(ev.imp?' · '+cmImpact(ev.imp):'');
  return '<div class="cm-ev'+(o.mini?' mini':'')+(news?' news':'')+'" data-carre>'
    +'<em class="cm-ev-sur">'+(fort?'<i class="cm-ev-f" aria-hidden="true"></i>':'')+sur+'</em>'
    +'<b class="cm-ev-t" lang="'+(ev.fr?'fr':'en')+'">'+esc(titre)+'</b>'
    +'<span class="cm-ev-q">'+esc(cmJourHeure(ev.j,ev.h))+(ev.gl?' · '+esc(ev.gl):'')+'</span>'
    +(!news&&(ev.pr||ev.pc)?'<div class="cm-ev-k"><div><span>Prévu</span><b>'+esc(ev.pr||'—')+'</b></div><div><span>Précédent</span><b>'+esc(ev.pc||'—')+'</b></div></div>':'')
    +'<div class="cm-ev-v">'+cmVerdictHTML(ev.v)+(ev.th?'<em>'+esc(ev.th)+'</em>':'')+'</div>'
    +(o.mini?'':'<p class="cm-ev-n">La lecture Minotor des réactions habituelles du marché : jamais une prévision ni un conseil.</p>')
  +'</div>';
}
/* Ce que montre une publication, dans l'ordre : le certificat et sa bande, la séance (son graphique relié au compte ;
   la carte de séance pour une séance saisie sans relevé, ou d'autrefois), l'annonce, les images. En mode « mini »
   (dans un repartage, une tuile) : une seule image, une courbe immobile. */
function cmMediaHTML(p,o){
  o=o||{};
  var E=cmEnv(p), nom=p.pseudo||sf.noms[p.uid]||'Trader', h='', pid=esc(p.id), dbl=o.mini?'':' ondblclick="sfDouble(event,\''+pid+'\')"';
  if(E.pay||E.chal){h+=cmCarrouselHTML(p,nom,o)+cmPayBandeHTML(E);return h}
  if(E.g)h+='<div class="cm-media cm-media-g"'+dbl+'>'+cmGrapheHTML(p,o)+'</div>';
  else if(E.s)h+=o.mini?'<div class="cm-media">'+sfActiviteHTML(E.s,{h:96,vu:true,cpt:true})+'</div>':'<div class="cm-media"'+dbl+'>'+sfActiviteHTML(E.s,{vu:!!CM.vus[p.id]})+'</div>';
  if(E.ev)h+='<div class="cm-media cm-media-ev"'+dbl+'>'+cmEvHTML(E.ev,o)+'</div>';
  if(E.bil)h+='<div class="cm-media cm-media-bil"'+dbl+'>'+cmBilHTML(E.bil,o)+'</div>';
  h+=cmCarrouselHTML(p,nom,o);
  if(E.sd&&typeof cmsSondageHTML==='function')h+='<div class="cm-media cm-media-sd">'+cmsSondageHTML(p,o)+'</div>';
  return h;
}

/* ═══ LE COMPOSITEUR ═══ */
function sfComposer(joindre){
  if(joindre){cmDetacher(true);sf.att='seance';cmSeancePoser(sf.iso);if(!sf.dansMain)sf.dans='seance'}
  if(soc.onglet!=='fil')soc.onglet='fil';
  sfStoryFermer();
  renderCommu();
  cmCompoVoir();
}
function cmCompoVoir(){
  var t=document.getElementById('sf-ta');
  if(t){try{t.focus({preventScroll:true})}catch(_){t.focus()}t.scrollIntoView({block:'center',behavior:cmCalme()?'auto':'smooth'})}
}
/* Joindre : un choix à la fois (séance, payout, challenge, annonce) ; les photos s'y ajoutent. */
function cmJoindre(k){
  if(k==='graph')k='seance';
  if(sf.att===k){cmDetacher();return}
  cmDetacher(true);
  sf.att=k;
  if(k==='seance'){cmSeancePoser(sf.iso);sf.dans='seance'}
  else if(k==='payout'||k==='challenge')sf.dans='payout';
  else if(k==='bilan'){sf.dans='payout';sf.bilM=cmBilDefaut(cmBilMois())}
  else if(k==='macro'){if(sf.dans!=='micro')sf.dans='macro';cmMacCharger()}
  else if(k==='sondage'){if(sf.dans!=='macro')sf.dans='micro';if(!sf.sd)sf.sd={q:'',o:['',''],d:'24h'}}
  sf.dansMain=false;
  renderCommu();
  if(k==='bilan')cmBilRemplir();
}
function cmDetacher(silence){
  if(sf.certImg){var I=cmImgs(),i=I.indexOf(sf.certImg);if(i>=0)I.splice(i,1);sf.certImg=null}
  sf.att=null;sf.joindre=false;sf.payId=null;sf.chalId=null;sf.ev=null;sf.sd=null;sf.certEnCours=false;
  if(!silence)renderCommu();
}
function cmDansChoisir(v){sf.dans=sf.dans===v?'':v;sf.dansMain=true;
  var g=document.querySelector('.cm-compo-dans');
  if(g)g.querySelectorAll('button[data-v]').forEach(function(b){var on=b.dataset.v===sf.dans;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});
}
/* La catégorie de la publication : la section choisie, sinon ce qui est joint. */
function cmCatCompo(){
  var a=sf.att, d=sf.dans;
  if(a==='challenge')return 'challenge';
  if(a==='payout'||a==='bilan')return 'payout';
  if(d==='payout')return 'payout';
  if(d==='seance'||a==='seance')return 'seance';
  if(d==='micro')return 'micro';
  if(d==='macro'||a==='macro')return 'macro';
  return 'analyse';
}
function sfComposerHTML(){
  // Au repos, une seule ligne : la photo, la capsule « Raconte ta séance… » et quatre ronds pour joindre (ta séance, des
  // photos, un payout, une actu) ; il se déplie dès qu'on y entre, qu'on écrit ou qu'on joint quelque chose (le même
  // compositeur qu'avant : ce qui est joint, les images, les puces, « Dans » et « Publier »), et se replie vide.
  var moi=sfMoi(), P=profilDonnees(), S=socProfil();
  if(!S.pseudo)return '<section class="cm-compo cm-compo-vide" aria-label="Publier">'+cmAv(moi,P.prenom||'?','m',false)
    +'<div><b>Choisis ton pseudo pour publier</b><span>Il s’affiche sur tes publications, tes stories et dans le classement.</span></div>'
    +'<button type="button" class="cm-btn cm-dore" onclick="openSettings()">Ouvrir Mon profil</button></section>';
  var I=cmImgs(), a=sf.att, ouvert=!!(a||I.length), deplie=ouvert||!!CM.compoOuvert;
  sf.joindre=a==='seance';
  var ph='Raconte ta séance…';
  var chip=function(k,l,ic){var on=a===k;return '<button type="button" class="cm-chip'+(on?' on':'')+'" aria-pressed="'+on+'" onclick="cmJoindre(\''+k+'\')">'+cmI(ic)+'<span>'+l+'</span></button>'};
  var rond=function(k,clic,ic,l){return '<button type="button" class="cm-cr" data-cr="'+k+'" onclick="'+clic+'" aria-label="'+l+'" data-tip="'+l+'">'+cmI(ic)+'</button>'};
  return '<section class="cm-compo'+(ouvert?' ouvert':'')+(deplie?' deplie':'')+'" onpaste="socColler(event)" onfocusin="cmCompoFocus(this,event)" onfocusout="cmCompoQuitter(this)"'
      +' aria-label="Publier dans le fil">'
    +'<div class="cm-compo-l">'+cmAv(moi,sf.noms[moi]||P.prenom,'m',false)
      +'<div class="cm-compo-cap"><textarea id="sf-ta" class="cm-ta" maxlength="1500" rows="1" placeholder="'+ph+'" aria-label="Ta publication" oninput="sfGrandir(this);cmCompteur(this)" onkeydown="cmTaTouche(event)"></textarea></div>'
      +'<div class="cm-compo-r" role="group" aria-label="Joindre">'
        +rond('seance',"cmJoindre('seance')",'courbe','Joindre ta séance')
        +rond('photos',"document.getElementById('soc-file').click()",'image','Ajouter des photos')
        +rond('payout',"cmJoindre('payout')",'payout','Joindre un payout')
        +rond('macro',"cmJoindre('macro')",'globe','Joindre une actu macro')
      +'</div></div>'
    +cmCompoPanneauHTML()
    +cmCompoImgsHTML(I)
    // Ce qu'on joint (une ligne), puis la section où ça part et « Publier ».
    +'<div class="cm-chips" role="group" aria-label="Joindre à ta publication">'
      +chip('seance','Séance','courbe')
      +'<input type="file" id="soc-file" accept="image/*" multiple hidden onchange="cmImgsAjouter(this.files);this.value=\'\'"/>'
      +'<button type="button" class="cm-chip'+(I.length?' on':'')+'" aria-pressed="'+!!I.length+'" onclick="document.getElementById(\'soc-file\').click()">'+cmI('image')+'<span>Photos'+(I.length?' · '+I.length:'')+'</span></button>'
      +chip('payout','Payout','payout')+chip('bilan','Bilan du mois','histo')+chip('challenge','Challenge','check')+chip('macro','Actu macro','globe')
      +(typeof cmsSondageEditHTML==='function'?chip('sondage','Sondage','sondage'):'')
    +'</div>'
    +'<div class="cm-compo-pied">'
      +'<div class="cm-compo-dans" role="radiogroup" aria-label="Publier dans"><span class="cm-dans-l">Dans</span>'+CM_DANS.map(function(x){var on=sf.dans===x[0];
        return '<button type="button" role="radio" aria-checked="'+on+'" data-v="'+x[0]+'" class="'+(on?'on':'')+'" onclick="cmDansChoisir(\''+x[0]+'\')">'+cmI(x[2])+'<span>'+x[1]+'</span></button>'}).join('')+'</div>'
      +'<span class="cm-sp"></span><span class="cm-compteur" id="cm-compteur" aria-live="polite"></span>'
      +'<button type="button" class="cm-btn cm-dore cm-publier" onclick="sfPublier()"'+(soc.envoi||sf.certEnCours?' disabled':'')+'>'+(soc.envoi?'Publication…':'Publier')+'</button>'
    +'</div>'
    +(S.prive?'<div class="cm-compo-prive">'+cmI('cadenas')+'Profil privé : ce que tu publies n’est visible que par tes abonnés acceptés.</div>':'')
  +'</section>';
}
/* Le compositeur se déplie quand on y entre (pas par l'un des quatre ronds : ils joignent, et ce qui est joint le
   déplie) ; il se replie quand on le quitte vide, sans rien de joint. */
function cmCompoFocus(c,e){
  if(!c||c.classList.contains('cm-compo-vide')||e&&e.target&&e.target.closest&&e.target.closest('.cm-cr'))return;
  CM.compoOuvert=true;
  c.classList.add('deplie');
}
function cmCompoQuitter(c){
  setTimeout(function(){
    if(!c||!c.isConnected||c.contains(document.activeElement))return;
    var t=c.querySelector('#sf-ta');
    if(t&&t.value.trim()||c.classList.contains('ouvert')||document.querySelector('#sf-prof.on,.jda-ov.on'))return;
    CM.compoOuvert=false;c.classList.remove('deplie');
  },140);
}
function cmCompteur(t){
  var c=document.getElementById('cm-compteur'); if(!c||!t)return;
  var r=1500-t.value.length; c.textContent=r<=300?r+' caractère'+(r>1?'s':'')+' restant'+(r>1?'s':''):''; c.classList.toggle('bas',r<=60);
}
function cmTaTouche(e){if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();sfPublier()}}
function cmCompoImgsHTML(I){
  if(!I.length)return '';
  return '<div class="cm-compo-imgs" role="list" aria-label="Tes images">'+I.map(function(u,k){
    return '<div class="cm-ci" role="listitem"><img src="'+u+'" alt="Image '+(k+1)+'"/>'+(u===sf.certImg?'<em class="cm-ci-cert">Certificat</em>':'')
      +'<button type="button" class="cm-rond mini" onclick="cmImgRetirer('+k+')" aria-label="Retirer l’image '+(k+1)+'">'+cmI('croix')+'</button></div>';
  }).join('')
  +(I.length<CM_IMG_MAX?'<button type="button" class="cm-ci plus" onclick="document.getElementById(\'soc-file\').click()" aria-label="Ajouter des images">'+cmI('plus')+'<span>'+I.length+' / '+CM_IMG_MAX+'</span></button>':'')+'</div>';
}
function cmCompoPanneauHTML(){
  var a=sf.att;
  if(a==='seance')return cmSeancePickHTML();
  if(a==='payout')return cmPayPickHTML();
  if(a==='challenge')return cmChalPickHTML();
  if(a==='bilan')return cmBilPickHTML();
  if(a==='macro')return cmMacPickHTML();
  if(a==='sondage'&&typeof cmsSondageEditHTML==='function')return cmsSondageEditHTML();
  return '';
}
/* ── Ta séance : son graphique relié au compte ──
   Les séances des 45 derniers jours : celles d'un relevé (les trades d'un compte, son graphique en vraies bougies), puis
   celles saisies à la main (pas de trades : la carte de séance, son résultat seul). */
function cmSeanceJours(){
  var J=cmGJours(), vu={};
  J.forEach(function(x){vu[x.iso]=1});
  (typeof sfJoursMoi==='function'?sfJoursMoi():[]).forEach(function(iso){if(!vu[iso]){vu[iso]=1;J.push({iso:iso,cpts:[]})}});
  return J.sort(function(a,b){return a.iso<b.iso?1:a.iso>b.iso?-1:0});
}
/* Choisit la séance d'un jour (sinon la dernière) et le compte qu'elle montre (celui qui a le plus de trades). */
function cmSeancePoser(iso){
  var J=cmSeanceJours(), j=J.find(function(x){return x.iso===iso})||J[0];
  sf.iso=j?j.iso:(iso||todayISO());
  if(j&&j.cpts.length){if(!j.cpts.some(function(c){return c.k===sf.gK}))sf.gK=j.cpts[0].k}
  else sf.gK=null;
  return j||null;
}
function cmGCompo(){return sf.att==='seance'&&sf.iso&&sf.gK?cmGPayload(sf.iso,sf.gK):null}
/* Ce que la publication emporte : le graphique du compte et sa séance, ou la séance saisie à la main. */
function cmSeanceCompo(){
  if(sf.att!=='seance')return {g:null,s:null};
  var g=cmGCompo();
  if(g)return {g:g,s:cmSeanceCompte(sf.iso,sf.gK)};
  return {g:null,s:sfJoursMoi().indexOf(sf.iso)>=0?sfSeanceMoi(sf.iso):null};
}
function cmSeancePickHTML(){
  var J=cmSeanceJours();
  if(!J.length)return '<div class="cm-pk"><p class="cm-pk-vide">'+cmI('bougies')+(cmADemo()?'Aucune séance de tes comptes réels sur les 45 derniers jours : seules elles se partagent, tes comptes démo restent ton entraînement.'
    :'Aucune séance sur les 45 derniers jours : importe le relevé de ta séance (CSV Tradovate) dans la fiche d’un compte, son graphique apparaîtra ici.')+'</p></div>';
  var j=cmSeancePoser(sf.iso), C=cmSeanceCompo();
  return '<div class="cm-pk"><div class="cm-pk-t">'+cmI('bougies')+'Ta séance <em>'+(j.cpts.length?'son graphique relié à ton compte : les vraies bougies et tes trades':'saisie sans relevé : son résultat, sans graphique')+'</em></div>'
    +'<div class="cm-jours" role="group" aria-label="La séance">'+J.slice(0,8).map(function(x){var on=x.iso===j.iso;
      return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="sf.iso=\''+x.iso+'\';renderCommu()">'+esc(sfJourCourt(x.iso))+'</button>'}).join('')+'</div>'
    +(j.cpts.length>1?'<div class="cm-pk-cpts" role="group" aria-label="Le compte">'+j.cpts.map(function(c){var on=c.k===sf.gK;
      return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="sf.gK=\''+esc(c.k)+'\';renderCommu()">'+(fLogo(c.f)||'')+'<span>'+esc(c.nom)+'</span><em>'+c.n+'</em></button>'}).join('')+'</div>':'')
    +(C.g?'<div class="cm-compo-apercu">'+cmGrapheCompoHTML(C)+'</div>'
      :C.s?'<div class="cm-compo-apercu">'+sfActiviteHTML(C.s,{h:120,vu:true,cpt:true})+'</div><p class="cm-pk-note cm-pk-sans">'+cmI('bougies')+'<span>Importe le relevé de cette séance dans la fiche de ton compte : son graphique se partagera à la place.</span></p>':'')
  +'</div>';
}
function cmGrapheCompoHTML(C){
  C=C||cmSeanceCompo(); var g=C.g; if(!g)return '';
  return cmGrapheHTML({id:'compo',g:g,s:C.s,texte:''},{cpt:true}).replace('data-cmg="compo"','data-cmg="compo" data-cmgk="compo:'+esc(g.iso+g.k)+'"').replace(/<button type="button" class="cm-rond cm-g-ag"[\s\S]*?<\/button>/,'');
}
function cmPayPickHTML(){
  var L=cmPayListe(), sel=sf.payId;
  if(!L.length)return '<div class="cm-pk"><p class="cm-pk-vide">'+cmI('payout')+'Aucun payout enregistré : signale-le sur la carte de ton compte financé ou dans la comptabilité, il apparaîtra ici.</p></div>';
  var x=L.find(function(y){return y.id===sel});
  // Un payout choisi : la liste se replie sur lui (« Changer » la rouvre).
  var vus=x&&!CM.pkOuvert?[x]:CM.pkTout?L:L.slice(0,6);
  return '<div class="cm-pk"><div class="cm-pk-t">'+cmI('payout')+(x?'Ton payout':'Choisis ton payout')+' <em>son certificat se dessine tout seul</em>'
    +(x&&!CM.pkOuvert&&L.length>1?'<button type="button" class="cm-lien cm-pk-ch" onclick="CM.pkOuvert=true;renderCommu()">Changer</button>':'')+'</div>'
    +'<div class="cm-pk-l" role="radiogroup" aria-label="Tes payouts">'+vus.map(function(y){var on=y.id===sel;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="cm-pk-i'+(on?' on':'')+'" onclick="cmPayChoisir(\''+esc(y.id)+'\')">'
        +'<span class="cm-pk-lg">'+(fLogo(y.f)||cmI('firme'))+'</span>'
        +'<span class="cm-pk-tx"><b>'+esc(y.f||'Payout')+'</b><em>'+esc((y.c?y.c+' · ':'')+cmDateC(y.d))+'</em></span>'
        +'<span class="cm-pk-v"><b class="pos" data-montant="payout">'+cmUsd(y.v)+'</b>'+(y.cert?'<em class="cm-cert ok">'+cmI('certif')+'Certifié</em>':'<em class="cm-cert">Sans certificat</em>')+(y.deja?'<em class="cm-pk-deja">Déjà partagé</em>':'')+'</span>'
      +'</button>'}).join('')+'</div>'
    +((!x||CM.pkOuvert)&&L.length>6&&!CM.pkTout?'<button type="button" class="cm-lien" onclick="CM.pkTout=true;renderCommu()">Voir les '+(L.length-6)+' autres</button>':'')
    +(x&&!x.cert?'<div class="cm-pk-note">'+cmI('certif')+'<span>Sans son certificat, ce payout ne compte pas dans le classement.</span><button type="button" class="cm-btn mini" onclick="cmCertAjouter(\''+esc(x.id)+'\')">Ajouter le certificat</button></div>':'')
    +(sf.certEnCours?'<div class="cm-pk-att" role="status">Le certificat se dessine…</div>':'')
  +'</div>';
}
function cmChalPickHTML(){
  var L=cmChalListe(), sel=sf.chalId;
  if(!L.length)return '<div class="cm-pk"><p class="cm-pk-vide">'+cmI('check')+(cmADemo()?'Aucun challenge réel validé pour l’instant : un challenge validé en démo ne se partage pas.'
    :'Aucun challenge validé pour l’instant : le premier apparaîtra ici, prêt à partager.')+'</p></div>';
  var x=L.find(function(y){return y.id===sel});
  var vus=x&&!CM.pkOuvert?[x]:CM.pkTout?L:L.slice(0,6);
  return '<div class="cm-pk"><div class="cm-pk-t">'+cmI('check')+(x?'Ton challenge validé':'Choisis ton challenge validé')+' <em>son certificat se dessine tout seul</em>'
    +(x&&!CM.pkOuvert&&L.length>1?'<button type="button" class="cm-lien cm-pk-ch" onclick="CM.pkOuvert=true;renderCommu()">Changer</button>':'')+'</div>'
    +'<div class="cm-pk-l" role="radiogroup" aria-label="Tes challenges validés">'+vus.map(function(y){var on=y.id===sel;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="cm-pk-i'+(on?' on':'')+'" onclick="cmChalChoisir(\''+esc(y.id)+'\')">'
        +'<span class="cm-pk-lg">'+(fLogo(y.f)||cmI('firme'))+'</span>'
        +'<span class="cm-pk-tx"><b>'+esc(y.c||'Challenge')+'</b><em>'+esc([y.f,y.d?'validé le '+cmDateC(y.d):'',y.se?cmPl(y.se,'séance'):''].filter(Boolean).join(' · '))+'</em></span>'
        +'<span class="cm-pk-v">'+(y.v?'<b class="'+tvCls(y.v)+'" data-montant="payout">'+tvSigne(y.v)+'</b>':'')+(y.deja?'<em class="cm-pk-deja">Déjà partagé</em>':'')+'</span>'
      +'</button>'}).join('')+'</div>'
    +((!x||CM.pkOuvert)&&L.length>6&&!CM.pkTout?'<button type="button" class="cm-lien" onclick="CM.pkTout=true;renderCommu()">Voir les '+(L.length-6)+' autres</button>':'')
    +(sf.certEnCours?'<div class="cm-pk-att" role="status">Le certificat se dessine…</div>':'')
  +'</div>';
}
/* Le certificat de Minotor (outils/coffre/certificat.js), dessiné sans ouvrir sa fenêtre. */
async function cmCertImage(type,id){
  if(typeof vcRendre!=='function'||typeof vcFichier!=='function'||typeof VC!=='object')return null;
  VC.type=type;VC.id=id;VC.format='post';
  try{var C=await vcRendre();if(!C||!VC.blob)return null;return {url:await socCompresser(vcFichier()),C:C}}
  catch(_){return null}
}
async function cmCertJoindre(type,id){
  sf.certEnCours=true; renderCommu();
  var r=await cmCertImage(type==='payout'?'pay':'chal',id);
  sf.certEnCours=false;
  if((type==='payout'?sf.payId:sf.chalId)!==id){renderCommu();return}
  var I=cmImgs();
  if(sf.certImg){var i=I.indexOf(sf.certImg);if(i>=0)I.splice(i,1);sf.certImg=null}
  if(r){I.unshift(r.url);if(I.length>CM_IMG_MAX)I.length=CM_IMG_MAX;sf.certImg=r.url;
    var t=document.getElementById('sf-ta');if(t&&!t.value.trim()){t.value=r.C.partage||'';sfGrandir(t)}}
  renderCommu();
}
function cmPayChoisir(id){sf.att='payout';sf.payId=id;sf.dans='payout';CM.pkOuvert=false;cmCertJoindre('payout',id)}
// Seulement un challenge de la liste (jamais un compte démo : son certificat ne se dessine pas pour la Communauté).
function cmChalChoisir(id){if(!cmChalListe().some(function(y){return y.id===id}))return;sf.att='challenge';sf.chalId=id;sf.dans='payout';CM.pkOuvert=false;cmCertJoindre('challenge',id)}
function cmPayPayload(id){
  var x=cmPayListe().find(function(y){return y.id===id}); if(!x)return null;
  var memes=cmPayListe().filter(function(y){return cmFirmeCle(y.f)===cmFirmeCle(x.f)}).reverse();
  return {id:x.id,f:x.f,c:x.c,v:Math.round(x.v*100)/100,d:x.d,n:memes.indexOf(x)+1||1,cert:x.cert};
}
function cmChalPayload(id){
  var x=cmChalListe().find(function(y){return y.id===id}); if(!x)return null;
  return {id:x.id,f:x.f,c:x.c,d:x.d,t:x.t||0,se:x.se||0,v:x.v||0};
}

/* ── Le bilan du mois (30 octobre 2026 ; demande de l'utilisateur : « dans Payouts, donne la possibilité de partager son
   bilan du mois en payout total et en net ») : ce que la comptabilité dit d'un mois — les payouts reçus (jamais ceux qui
   attendent : la règle de la comptabilité), les dépenses (un remboursement en moins), le net = payouts − dépenses. Le
   trader choisit ce qu'il montre : les payouts et le net, les payouts seuls ou le net seul ; seul ce qu'il montre part
   avec la publication (bil = {m, vue, pay, n, cert, f, dep, net}). Une comptabilité n'a jamais de ligne démo. ── */
var CM_BIL_VUES=[['deux','Payouts et net'],['pay','Payouts'],['net','Net']];
function cmBilMois(){
  var d=getUserData()||{}, A=(typeof ensureAccountingShape==='function'?ensureAccountingShape(d).accounting:d.accounting)||{}, C=cmCertifies(d), M={};
  var mois=function(r){var k=String(r&&r.date||'').slice(0,7);return /^\d{4}-\d{2}$/.test(k)?k:''};
  var de=function(k){return M[k]||(M[k]={m:k,pay:0,dep:0,n:0,cert:0,nd:0,fv:{}})};
  (A.payouts||[]).forEach(function(r){
    var v=Number(r&&r.amount)||0, k=mois(r); if(!(v>0)||!k||r.attente)return;
    var x=de(k), f=String(r.propfirm||'').trim(); x.pay+=v; x.n++; if(C[r.id])x.cert++; if(f&&typeof jdFirmeTexte==='function')f=jdFirmeTexte(f); if(f)x.fv[f]=(x.fv[f]||0)+v;
  });
  (A.expenses||[]).forEach(function(e){var v=Number(e&&e.price)||0, k=mois(e); if(!v||!k)return; var x=de(k); x.dep+=v; x.nd++});
  var auj=todayISO().slice(0,7), r2=function(v){return Math.round(v*100)/100};
  return Object.keys(M).filter(function(k){return k<=auj}).sort().reverse().slice(0,12).map(function(k){
    var x=M[k]; x.pay=r2(x.pay); x.dep=r2(x.dep); x.net=r2(x.pay-x.dep);
    x.f=Object.keys(x.fv).sort(function(a,b){return x.fv[b]-x.fv[a]}); return x;
  });
}
// Le mois proposé : celui-ci s'il a déjà un payout, sinon le dernier qui en a un, sinon le dernier qui a une ligne.
// Le net, signé, au format des montants de la Communauté (« +$1,745 », « −$320 »).
function cmBilSigne(v){v=Number(v)||0;return (v>0?'+':v<0?'−':'')+cmUsd(v)}
function cmBilDefaut(L){var a=todayISO().slice(0,7), x=L.find(function(y){return y.m===a&&y.n})||L.find(function(y){return y.n})||L[0];return x?x.m:''}
function cmBilNom(k,court){
  var d=new Date(String(k||'')+'-15T12:00:00'); if(isNaN(d))return '';
  var t=d.toLocaleDateString('fr-FR',court?{month:'short',year:d.getFullYear()!==new Date().getFullYear()?'2-digit':undefined}:{month:'long',year:'numeric'}).replace('.','');
  return t.charAt(0).toUpperCase()+t.slice(1);
}
function cmBilPayload(){
  var x=cmBilMois().find(function(y){return y.m===sf.bilM}); if(!x)return null;
  var v=CM_BIL_VUES.some(function(z){return z[0]===sf.bilVue})?sf.bilVue:'deux', b={m:x.m,vue:v};
  if(v!=='net'){b.pay=x.pay;b.n=x.n;b.cert=x.cert;b.f=x.f.slice(0,4)}
  if(v!=='pay')b.net=x.net;
  if(v==='deux')b.dep=x.dep;
  return b;
}
// Le texte proposé (seulement dans un champ vide, ou qui n'a que le texte proposé d'avant).
function cmBilTexte(b){
  var m=cmBilNom(b.m).toLowerCase(), de=/^[aeiouyéèêàâîôû]/i.test(m)?'d’':'de ';
  if(b.vue==='pay')return 'Mon bilan '+de+m+' : '+cmUsd(b.pay)+' de payouts reçus. #payout';
  if(b.vue==='net')return 'Mon bilan '+de+m+' : '+cmBilSigne(b.net)+' net, payouts moins dépenses. #payout';
  return 'Mon bilan '+de+m+' : '+cmUsd(b.pay)+' de payouts, '+cmBilSigne(b.net)+' net une fois mes dépenses retirées. #payout';
}
function cmBilRemplir(){
  var t=document.getElementById('sf-ta'), b=cmBilPayload(); if(!t||!b)return;
  var nv=cmBilTexte(b);
  if(!t.value.trim()||t.value===sf.bilTxt){t.value=nv;sfGrandir(t);cmCompteur(t)}
  sf.bilTxt=nv;
}
function cmBilChoisir(m){sf.att='bilan';sf.bilM=m;sf.dans='payout';renderCommu();cmBilRemplir()}
function cmBilVue(v){sf.bilVue=v;renderCommu();cmBilRemplir()}
function cmBilPickHTML(){
  var L=cmBilMois();
  if(!L.length)return '<div class="cm-pk"><p class="cm-pk-vide">'+cmI('histo')+'Ta comptabilité est encore vide : tes payouts et tes dépenses du mois feront ton bilan, prêt à partager.</p></div>';
  if(!L.some(function(x){return x.m===sf.bilM}))sf.bilM=cmBilDefaut(L);
  var vue=CM_BIL_VUES.some(function(z){return z[0]===sf.bilVue})?sf.bilVue:'deux', b=cmBilPayload(), pt=socProfil().partages||[];
  return '<div class="cm-pk cm-pk-bil"><div class="cm-pk-t">'+cmI('histo')+'Ton bilan du mois <em>les payouts reçus et le net : payouts moins dépenses</em></div>'
    +'<div class="cm-jours" role="group" aria-label="Le mois">'+L.map(function(x){var on=x.m===sf.bilM, dj=pt.indexOf('bil:'+x.m)>=0;
      return '<button type="button" class="'+(on?'on':'')+'" aria-pressed="'+on+'" onclick="cmBilChoisir(\''+x.m+'\')"'+(dj?' data-tip="Déjà partagé"':'')+'>'+esc(cmBilNom(x.m,true))+(dj?' ·':'')+'</button>'}).join('')+'</div>'
    +'<div class="cm-seg cm-pk-seg" role="radiogroup" aria-label="Ce que tu montres">'+CM_BIL_VUES.map(function(z){var on=vue===z[0];
      return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" onclick="cmBilVue(\''+z[0]+'\')">'+z[1]+'</button>'}).join('')+'</div>'
    +(b?'<div class="cm-compo-apercu">'+cmBilHTML(b)+'</div>':'')
    +'<p class="cm-pk-note">'+cmI('histo')+'<span>'+(vue==='pay'?'Seul le total de tes payouts part : tes dépenses et ton net restent privés.'
      :vue==='net'?'Seul ton net part : ni le total de tes payouts ni tes dépenses.'
      :'Tes payouts reçus, tes dépenses et ton net du mois, lus dans ta comptabilité.')+'</span></p>'
  +'</div>';
}
/* La carte du bilan, dans la publication : le mois en grand, les payouts (vert : un gain), le net (vert ou rouge), la barre
   payouts / dépenses (pleine, les dépenses en gris), les prop firms. Les montants portent data-montant : un trader les a
   choisis pour la publication. */
function cmBilHTML(b,o){
  o=o||{}; if(!b||!b.m)return '';
  var aP=b.pay!=null, aN=b.net!=null, aD=b.dep!=null, net=Number(b.net)||0, pay=Number(b.pay)||0, dep=Number(b.dep)||0;
  var k='';
  if(aP)k+='<div class="cm-bil-c"><span>Payouts reçus</span><b class="hausse">'+cmUsd(pay)+'</b><em>'+esc(cmPl(b.n||0,'payout')+(b.cert?' · dont '+b.cert+' certifié'+(b.cert>1?'s':''):''))+'</em></div>';
  if(aN)k+='<div class="cm-bil-c"><span>Net du mois</span><b class="'+(net>0?'hausse':net<0?'baisse':'egal')+'">'+cmBilSigne(net)+'</b><em>'+(aD?'Dépenses : '+cmUsd(dep):'payouts moins dépenses')+'</em></div>';
  var tot=pay+Math.max(0,dep), bar=aP&&aD&&tot>0?'<div class="cm-bil-bar" role="img" aria-label="'+esc('Payouts '+cmUsd(pay)+', dépenses '+cmUsd(dep))+'">'
    +'<i class="p" style="flex:'+(pay/tot).toFixed(4)+' 1 0"></i>'+(dep>0?'<i class="d" style="flex:'+(dep/tot).toFixed(4)+' 1 0"></i>':'')+'</div>'
    +'<div class="cm-bil-lg"><span><i class="p"></i>Payouts</span><span><i class="d"></i>Dépenses</span>'+(pay>0&&dep>0?'<span class="cm-bil-x">'+esc(cmUsd(Math.round(pay/dep*100)/100))+' pour 1 $ investi</span>':'')+'</div>':'';
  var f=Array.isArray(b.f)&&b.f.length&&!o.mini?'<div class="cm-bil-f">'+b.f.slice(0,4).map(function(n){return '<span>'+(fLogo(n)||'')+esc(n)+'</span>'}).join('')+'</div>':'';
  return '<div class="cm-bil'+(o.mini?' mini':'')+(aP&&aN?'':' un')+'" data-carre data-montant="bilan">'
    +'<em class="cm-bil-sur">'+cmI('histo')+'<span>Bilan du mois</span></em>'
    +'<b class="cm-bil-m">'+esc(cmBilNom(b.m))+'</b>'
    +'<div class="cm-bil-k">'+k+'</div>'+bar+f
  +'</div>';
}

/* ── Les annonces et les news (actu macro) : l'agenda (api/agenda) et le fil, ceux du Mode Trading. ── */
async function cmMacCharger(force){
  if(CM.macCh)return; if(CM.mac&&!force&&Date.now()-CM.mac.t<10*60e3)return;
  CM.macCh=true;
  var get=function(u){return fetch(u,{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})};
  var r=await Promise.all([get('/api/agenda'),get('/api/fil?fr=1')]);
  CM.mac={t:Date.now(),ag:(r[0]&&Array.isArray(r[0].evts))?r[0].evts:[],fil:(r[1]&&Array.isArray(r[1].titres))?r[1].titres:[],agKo:!r[0],filKo:!r[1]};
  CM.macCh=false;
  if(currentView==='commu')renderCommu();
}
function cmParisJH(ts){
  var d=new Date(Number(ts)||0);
  try{return {j:d.toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'}),h:d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'})}}
  catch(_){return {j:spIso(d),h:''}}
}
function cmMacAnnonces(){
  var now=Date.now();
  return ((CM.mac&&CM.mac.ag)||[]).filter(function(e){return e&&e.ts&&(e.impact==='High'||(e.impact==='Medium'&&e.pays==='USD'))&&e.ts>now-36*36e5&&e.ts<now+8*864e5})
    .sort(function(a,b){return a.ts-b.ts}).slice(0,24);
}
function cmMacNews(){
  return ((CM.mac&&CM.mac.fil)||[]).slice(0,40).map(function(x){
    var A=typeof mtNxLire==='function'?mtNxLire(x.t,x.f||'',{rouge:!!x.r}):null;
    return {x:x,A:A,poids:x.r?3:A&&A.niv==='important'?2:A&&A.niv==='donnee'?1:0};
  }).sort(function(a,b){return b.poids-a.poids||(b.x.d||0)-(a.x.d||0)}).slice(0,20);
}
function cmEvAnnonce(e){
  var A=typeof mtNxLireEvt==='function'?mtNxLireEvt(e,null):null, T=A&&typeof MT_NX_TH==='object'?MT_NX_TH[A.theme]:null, jh=cmParisJH(e.ts);
  var gl=typeof mtGlose==='function'?mtGlose(e.titre):'';
  return {k:'annonce',id:String(e.id||''),t:e.titre||'',j:jh.j,h:jh.h,pays:e.pays||'',imp:e.impact||'',pr:e.prevu||'',pc:e.prec||'',v:cmVerdictDe(A),th:T&&A.theme!=='autre'?T.n:'',gl:typeof gl==='string'?gl.slice(0,90):''};
}
function cmEvNews(x,A){
  var T=A&&typeof MT_NX_TH==='object'?MT_NX_TH[A.theme]:null, jh=cmParisJH(x.d);
  return {k:'news',id:String(x.id||''),t:x.t||'',fr:x.f||'',j:jh.j,h:jh.h,urg:!!x.r,v:cmVerdictDe(A),th:T&&A.theme!=='autre'?T.n:''};
}
function cmMacPickHTML(){
  if(!CM.mac){cmMacCharger();return '<div class="cm-pk"><div class="cm-pk-att" role="status">Les annonces et les news arrivent…</div></div>'}
  var ong=sf.macOng==='news'?'news':'annonces';
  var seg='<div class="cm-seg cm-pk-seg" role="radiogroup" aria-label="Annonces ou news">'+[['annonces','Annonces de la semaine'],['news','News']].map(function(x){var on=ong===x[0];
    return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" onclick="sf.macOng=\''+x[0]+'\';renderCommu()">'+x[1]+'</button>'}).join('')+'</div>';
  var liste='', sel=sf.ev&&sf.ev.id;
  if(ong==='annonces'){
    var L=cmMacAnnonces();
    liste=L.length?L.map(function(e){var jh=cmParisJH(e.ts), on=sel===String(e.id||''), A=typeof mtNxLireEvt==='function'?mtNxLireEvt(e,null):null;
      return '<button type="button" role="radio" aria-checked="'+on+'" class="cm-pk-i cm-pk-ev'+(on?' on':'')+'" onclick="cmMacChoisirA(\''+esc(String(e.id||''))+'\')">'
        +'<span class="cm-pk-h"><b>'+esc(jh.h)+'</b><em>'+esc(jh.j===todayISO()?'Auj.':cmDateC(jh.j))+'</em></span>'
        +'<span class="cm-pk-tx"><b lang="en">'+esc(e.titre)+'</b><em>'+esc((e.pays||'')+' · '+cmImpact(e.impact))+'</em></span>'
        +'<span class="cm-pk-v"><i class="cm-imp '+(e.impact==='High'?'f':'m')+'" aria-hidden="true"></i>'+(A?cmVerdictHTML(cmVerdictDe(A),true):'')+'</span></button>'}).join('')
      :'<p class="cm-pk-vide">'+(CM.mac.agKo?'L’agenda ne répond pas pour l’instant : réessaie dans un moment.':'Pas d’annonce forte cette semaine.')+'</p>';
  }else{
    var N=cmMacNews();
    liste=N.length?N.map(function(z){var x=z.x, on=sel===String(x.id||''), jh=cmParisJH(x.d);
      return '<button type="button" role="radio" aria-checked="'+on+'" class="cm-pk-i cm-pk-ev'+(on?' on':'')+'" onclick="cmMacChoisirN(\''+esc(String(x.id||''))+'\')">'
        +'<span class="cm-pk-h"><b>'+esc(jh.h)+'</b><em>'+(x.r?'Urgent':z.A&&z.A.niv==='important'?'Important':'')+'</em></span>'
        +'<span class="cm-pk-tx"><b'+(x.f?' lang="fr"':' lang="en"')+'>'+esc(x.f||x.t)+'</b></span>'
        +'<span class="cm-pk-v">'+(z.A?cmVerdictHTML(cmVerdictDe(z.A),true):'')+'</span></button>'}).join('')
      :'<p class="cm-pk-vide">'+(CM.mac.filKo?'Le fil des news ne répond pas pour l’instant.':'Pas de news pour l’instant.')+'</p>';
  }
  return '<div class="cm-pk"><div class="cm-pk-t">'+cmI('globe')+'Une actu macro <em>son effet habituel sur le Nasdaq, lu par Minotor</em></div>'+seg
    +'<div class="cm-pk-l cm-pk-l-ev" role="radiogroup" aria-label="'+(ong==='news'?'Les news':'Les annonces')+'">'+liste+'</div>'
    +(sf.ev?'<div class="cm-compo-apercu">'+cmEvHTML(sf.ev)+'</div>':'')+'</div>';
}
function cmMacChoisirA(id){var e=cmMacAnnonces().find(function(x){return String(x.id||'')===id});if(!e)return;sf.att='macro';sf.ev=cmEvAnnonce(e);if(sf.dans!=='micro')sf.dans='macro';renderCommu()}
function cmMacChoisirN(id){var z=cmMacNews().find(function(y){return String(y.x.id||'')===id});if(!z)return;sf.att='macro';sf.ev=cmEvNews(z.x,z.A);if(sf.dans!=='micro')sf.dans='macro';renderCommu()}

/* ── Publier ── */
async function sfPublier(){
  var P=socProfil(); if(!P.pseudo){openSettings();return}
  var ta=document.getElementById('sf-ta'), texte=String(ta&&ta.value||'').trim().slice(0,1500);
  var I=cmImgs().slice(0,CM_IMG_MAX), a=sf.att;
  var SC=cmSeanceCompo(), s=SC.s, g=SC.g;
  var pay=a==='payout'&&sf.payId?cmPayPayload(sf.payId):null, chal=a==='challenge'&&sf.chalId?cmChalPayload(sf.chalId):null;
  var ev=a==='macro'?sf.ev:null, bil=a==='bilan'?cmBilPayload():null;
  // Un sondage : sa question et au moins deux réponses (vivant.js) ; il manque quelque chose, le champ le dit.
  var sd=null;
  if(a==='sondage'&&typeof cmsSondagePayload==='function'){sd=cmsSondagePayload();if(!sd)return}
  if(!texte&&!I.length&&!s&&!g&&!pay&&!chal&&!ev&&!sd&&!bil){if(ta){ta.focus();ta.classList.remove('cm-secoue');void ta.offsetWidth;ta.classList.add('cm-secoue')}return}
  if(soc.envoi||sf.certEnCours)return;
  soc.envoi=true; renderCommu();
  var F=window.fbFns, cat=cmCatCompo();
  var base={uid:currentUser.uid,pseudo:P.pseudo,texte:texte,img:!!I.length,cree:Date.now(),votes:{},nCom:0};
  var plus={cat:cat};
  if(I.length>1)plus.ni=I.length;
  if(s){plus.type='seance';plus.s=sfPourFirestore(s)}
  if(g)plus.g=g; if(pay)plus.pay=pay; if(chal)plus.chal=chal; if(ev)plus.ev=ev; if(sd)plus.sd=sd; if(bil)plus.bil=bil;
  if(typeof cmvPublierPlus==='function')cmvPublierPlus(plus,g);   // « Revue demandée » (revues.js)
  // Les traders tagués (@pseudo, mentions.js) : ils sont prévenus.
  var men=typeof cmnUids==='function'?cmnUids(texte):[];
  if(men.length)plus.men=men;
  var mini=sfMini();
  try{
    var ref;
    try{ref=await F.addDoc(F.collection(window.fbDb,'posts'),Object.assign({},base,plus,mini?{av:mini}:{}))}
    catch(e){
      if(e.code!=='permission-denied'&&e.code!=='invalid-argument')throw e;
      // Les règles n'acceptent que l'ancienne forme (ou Firestore refuse une donnée) : tout part dans l'enveloppe.
      ref=await F.addDoc(F.collection(window.fbDb,'posts'),Object.assign({},base,{texte:cmEnvTexte(texte,plus,s)}));
    }
    if(I.length){
      await F.setDoc(F.doc(window.fbDb,'postImg',ref.id),{uid:currentUser.uid,data:I[0]}); socImgCache[ref.id]=I[0];
      for(var k=1;k<I.length;k++){
        try{await F.setDoc(F.doc(window.fbDb,'postImg',ref.id+'_'+(k+1)),{uid:currentUser.uid,data:I[k]});socImgCache[ref.id+'_'+(k+1)]=I[k]}
        catch(_){break}
      }
    }
    if(pay||chal||bil){
      var d=getUserData(), cle=pay?'pay:'+pay.id:chal?'chal:'+chal.id:'bil:'+bil.m; d.social=Object.assign({pseudo:'',visible:false},d.social);
      var pt=(d.social.partages||[]).filter(function(x){return x!==cle});
      pt.unshift(cle); d.social.partages=pt.slice(0,200);
      saveUserData(d);
    }
    if(men.length&&typeof cmnNotifier==='function')cmnNotifier(men,{pid:ref.id,t:'post',ex:texte});
    soc.imgs=[]; soc.img=null; sf.certImg=null; sf.att=null; sf.joindre=false; sf.payId=null; sf.chalId=null; sf.ev=null; sf.sd=null; sf.bilTxt=''; sf.dans=''; sf.dansMain=false;
    var t2=document.getElementById('sf-ta'); if(t2)t2.value='';
    sf.pubie=ref.id;
    if(typeof notifPostNeuf==='function')notifPostNeuf(ref.id);   // la cloche suit tout de suite ses likes (barre.js)
    if(sf.sec&&sf.sec!=='tout'&&sf.sec!==cmSecDe(cat))sf.sec=cmSecDe(cat);
    if(sf.filtre==='favoris')sf.filtre='tous';
  }catch(e){jdAlerte({titre:'Publication impossible',texte:e.code==='permission-denied'?'Les règles Firestore de la Communauté ne sont pas encore publiées.':'Ta publication n’a pas pu être enregistrée. Réessaie dans un instant.'+(e.message?' (Détail : '+e.message+')':''),type:'err'})}
  soc.envoi=false;
  cmApresPublier();
}

/* ═══ LES SECTIONS DU FIL ═══ */
function cmSecChoisir(v){
  sf.sec=v; if(v!=='analyses')sf.ana='tout';
  if(!sf.att&&!sf.dansMain){sf.dans=v==='seances'?'seance':v==='payouts'?'payout':''}
  renderCommu();
  var f=document.querySelector('.cm-filtres'); if(f&&f.getBoundingClientRect().top<80)f.scrollIntoView({block:'start',behavior:cmCalme()?'auto':'smooth'});
}
function cmFiltrerSec(l){
  var sec=sf.sec||'tout', ana=sf.ana||'tout';
  if(sec==='tout')return l;
  return l.filter(function(p){
    var c=cmCat(p); if(cmSecDe(c)!==sec)return false;
    if(sec==='analyses'&&ana!=='tout'&&c!==ana)return false;
    return true;
  });
}
/* Le raccourci d'une section : ce qu'il y a à partager, prêt en un clic. */
function cmRacHTML(){
  var sec=sf.sec||'tout'; if(sec==='tout'||!socProfil().pseudo)return '';
  var b=function(clic,ic,l){return '<button type="button" class="cm-btn" onclick="'+clic+'">'+cmI(ic)+l+'</button>'};
  var ligne=function(ic,titre,sous,boutons){return '<div class="cm-rac-l"><span class="cm-rac-i">'+cmI(ic)+'</span><div class="cm-rac-t"><b>'+titre+'</b><span>'+sous+'</span></div><div class="cm-rac-b">'+boutons+'</div></div>'};
  var h='';
  if(sec==='seances'){
    // Ta dernière séance, telle qu'elle partira : le graphique du compte qui a le plus de trades ce jour-là.
    var j=cmSeanceJours()[0];
    if(j){var c=j.cpts[0], s=c?cmSeanceCompte(j.iso,c.k):sfSeanceMoi(j.iso);
      h+=ligne(c?'bougies':'courbe','Ta dernière séance · '+esc(sfJourCourt(j.iso)),'<span data-montant="seance"><b class="'+tvCls(s.net)+'">'+tvSigne(s.net)+'</b></span>'+(s.n?' · '+cmPl(s.n,'trade'):'')+(c?' · '+esc(c.nom):''),
        b('cmRacSeance(\''+j.iso+'\')','courbe','Partager'));}
    else h+=ligne('courbe','Ta séance se partage ici',cmADemo()?'Seules les séances de tes comptes réels se partagent : tes comptes démo restent ton entraînement.'
      :'Importe ton relevé depuis la fiche d’un compte : son graphique sera prêt en un clic.','');
  }else if(sec==='payouts'){
    var P=cmPayListe(), p=P.find(function(x){return !x.deja})||P[0], C=cmChalListe(), c=C.find(function(x){return !x.deja});
    if(p)h+=ligne('payout','Ton payout du '+esc(cmDateC(p.d))+(p.deja?' · déjà partagé':''),'<span data-montant="payout"><b class="pos">'+cmUsd(p.v)+'</b></span> · '+esc(p.f||'')+(p.cert?' · <em class="cm-cert ok">'+cmI('certif')+'Certifié</em>':' · <em class="cm-cert">Sans certificat</em>'),
      b('cmRacPayout(\''+esc(p.id)+'\')','payout','Partager')+(p.cert?'':b('cmCertAjouter(\''+esc(p.id)+'\')','certif','Certifier')));
    // Le bilan du mois : celui-ci s'il a déjà un payout, sinon le dernier qui en a un.
    var BL=cmBilMois(), bm=BL.find(function(x){return x.m===cmBilDefaut(BL)}), bdj=bm&&(socProfil().partages||[]).indexOf('bil:'+bm.m)>=0;
    if(bm)h+=ligne('histo','Ton bilan '+(/^[aeiouyéèêàâîôû]/i.test(cmBilNom(bm.m))?'d’':'de ')+esc(cmBilNom(bm.m).toLowerCase())+(bdj?' · déjà partagé':''),
      '<span data-montant="bilan"><b class="pos">'+cmUsd(bm.pay)+'</b> de payouts · <b class="'+tvCls(bm.net)+'">'+cmBilSigne(bm.net)+'</b> net</span>',
      b('cmRacBilan(\''+bm.m+'\')','histo','Partager'));
    if(c)h+=ligne('check','Challenge validé · '+esc(c.c),esc([c.f,c.d?'le '+cmDateC(c.d):''].filter(Boolean).join(' · ')),b('cmRacChal(\''+esc(c.id)+'\')','check','Partager'));
    if(!p&&!c)h+=ligne('payout','Ton prochain payout se partage ici','Avec son certificat, dessiné tout seul : il comptera dans le classement.','');
  }else{
    if(!CM.mac)cmMacCharger();
    var A=cmMacAnnonces().filter(function(e){return e.pays==='USD'&&e.impact==='High'&&e.ts>Date.now()-6*36e5})[0];
    if(A){var jh=cmParisJH(A.ts);h+=ligne('calendrier',esc(A.titre)+' · '+esc(cmJourHeure(jh.j,jh.h)),'Prévu '+esc(A.prevu||'—')+' · précédent '+esc(A.prec||'—'),b('cmRacAnnonce(\''+esc(String(A.id||''))+'\')','globe','Commenter'))}
    h+=ligne('bulle','Une news, une idée de trade, ton analyse','Macro (Fed, inflation, emploi) ou micro (une entreprise, un secteur) : choisis la section en publiant.',b('cmRacNews()','globe','Une news'));
  }
  return h?'<section class="cm-rac" aria-label="Partager en un clic">'+h+'</section>':'';
}
function cmRacSeance(j){cmDetacher(true);sf.att='seance';sf.gK=null;cmSeancePoser(j);sf.dans='seance';sf.dansMain=false;renderCommu();cmCompoVoir()}
function cmRacPayout(id){cmDetacher(true);cmPayChoisir(id);setTimeout(cmCompoVoir,30)}
function cmRacChal(id){cmDetacher(true);cmChalChoisir(id);setTimeout(cmCompoVoir,30)}
function cmRacBilan(m){cmDetacher(true);sf.att='bilan';sf.bilM=m;sf.dans='payout';sf.dansMain=false;renderCommu();cmBilRemplir();cmCompoVoir()}
function cmRacAnnonce(id){cmDetacher(true);cmMacChoisirA(id);cmCompoVoir()}
function cmRacNews(){cmDetacher(true);sf.att='macro';sf.macOng='news';if(sf.dans!=='micro')sf.dans='macro';cmMacCharger();renderCommu();cmCompoVoir()}

/* ═══ UNE PUBLICATION EN GRAND (depuis un profil, Explorer, un repartage) ═══ */
function cmPostOuvrir(pid,liste,o){
  var p=socPost(pid);
  if(!p){cmPostCharger(pid,liste,o);return}
  // Déjà dans le fil affiché : on y va (sauf o.grand : la carte de l'accueil l'ouvre toujours en grand, outils/accueil/communaute.js).
  var dans=!(o&&o.grand)&&document.querySelector('#soc-host #sf-p-'+CSS.escape(pid));
  if(dans&&!document.querySelector('#cm-pv.on,#cm-rl.on')){dans.scrollIntoView({block:'center',behavior:cmCalme()?'auto':'smooth'});dans.classList.remove('cm-eclaire');void dans.offsetWidth;dans.classList.add('cm-eclaire');return}
  if(!document.querySelector('#cm-pv.on'))CM.pvRetour=document.activeElement;
  if(typeof liste==='string')liste=(CM.listes||{})[liste];
  CM.pv={pid:pid,l:(Array.isArray(liste)&&liste.indexOf(pid)>=0?liste:[pid])};
  var nom=p.pseudo||sf.noms[p.uid]||'Trader', i=CM.pv.l.indexOf(pid), n=CM.pv.l.length;
  // En grand, comme sur Instagram : le média à gauche, l'auteur, le texte et les commentaires à droite (les gestes et le
  // champ restent en bas) ; une publication sans média, ou un écran étroit, sur une colonne.
  var corps=sfPostHTML(p,0,{grand:true}), aM=/^<article class="[^"]*\ba-media\b/.test(corps);
  var el=sfCalque('cm-pv'); el.className='cm-pv on'; el.setAttribute('data-casse','non');
  el.innerHTML='<div class="cm-pv-fond" onclick="cmPostFermer()"></div>'
    +'<div class="cm-pv-c'+(aM?' a-media':'')+'" role="dialog" aria-modal="true" aria-label="Publication de '+esc(nom)+'" tabindex="-1">'
      +'<div class="cm-pv-bar">'+(n>1?'<button type="button" class="cm-rond" onclick="cmPostAller(-1)" aria-label="Publication précédente"'+(i<=0?' disabled':'')+'>'+cmI('gauche')+'</button><span class="cm-pv-n">'+(i+1)+' / '+n+'</span><button type="button" class="cm-rond" onclick="cmPostAller(1)" aria-label="Publication suivante"'+(i>=n-1?' disabled':'')+'>'+cmI('droite')+'</button>':'')
        +'<span class="cm-sp"></span><button type="button" class="cm-rond cm-pv-x" onclick="cmPostFermer()" aria-label="Fermer">'+cmI('croix')+'</button></div>'
      +'<div class="cm-pv-b">'+corps+'</div>'
    +'</div>';
  var art=el.querySelector('.cm-post'); if(art)art.classList.add('cm-in','cm-deja');
  el.querySelectorAll('.cm-anim').forEach(function(x){x.classList.add('cm-vu')});
  document.documentElement.classList.add('sf-bloque');
  document.removeEventListener('keydown',cmPostTouche,true); document.addEventListener('keydown',cmPostTouche,true);
  socImages(); cmGMonterTout(el); cmOrigsCharger();
  if(p.nCom)sfComs(pid,false,el.querySelector('.cm-post'));
  requestAnimationFrame(function(){var c=el.querySelector('.cm-pv-c');if(c)c.focus({preventScroll:true})});
}
async function cmPostCharger(pid,liste,o){
  try{var F=window.fbFns, x=await F.getDoc(F.doc(window.fbDb,'posts',pid));if(x.exists()){CM.orig[pid]=Object.assign({id:pid},x.data());cmPostOuvrir(pid,liste,o);return}}catch(_){}
  sfToast('Cette publication n’est plus disponible');
}
function cmPostAller(s){var V=CM.pv;if(!V)return;var i=V.l.indexOf(V.pid)+s;if(i<0||i>=V.l.length)return;cmPostOuvrir(V.l[i],V.l)}
function cmPostTouche(e){
  var el=document.getElementById('cm-pv'); if(!el||!el.classList.contains('on'))return;
  if(document.querySelector('#cm-gv.on,#sf-prof.on')||(document.getElementById('soc-lb')||{classList:{contains:function(){return false}}}).classList.contains('on'))return;
  var t=e.target, champ=t&&t.closest&&t.closest('input,textarea,[contenteditable]');
  // Échap dans le champ d'une réponse : on cesse de répondre, la publication reste ouverte.
  if(e.key==='Escape'&&champ&&champ.closest('.cm-ajout')){var ap=champ.closest('.cm-post');if(ap&&cmReAnnuler(ap.dataset.pid)){e.preventDefault();e.stopPropagation();return}}
  if(e.key==='Escape'){if(document.querySelector('#cm-pv .cm-menu.on')){cmMenusFermer();return}e.preventDefault();e.stopPropagation();cmPostFermer();return}
  if(!champ&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!(t&&t.closest&&t.closest('.cm-car-r,.cm-note-r'))){e.preventDefault();cmPostAller(e.key==='ArrowRight'?1:-1);return}
  if(e.key==='Tab'){
    var f=[].slice.call(el.querySelectorAll('button:not([disabled]),input:not([type=hidden]),textarea,[tabindex="0"],a[href]')).filter(function(x){return x.offsetParent});
    if(!f.length)return; var i=f.indexOf(document.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}
  }
}
function cmPostFermer(){
  var el=document.getElementById('cm-pv'); if(!el)return;
  el.classList.remove('on'); el.innerHTML='';
  Object.keys(CM.g).forEach(function(k){var G=CM.g[k];if(G&&G.hote&&!G.hote.isConnected){cmGRjArret(G);if(G.rjObs){G.rjObs.disconnect();G.rjObs=null}try{G.chart.remove()}catch(_){}delete CM.g[k]}});
  var der=CM.pv&&CM.pv.pid; CM.pv=null;
  if(!document.querySelector('#cm-gv.on,#sf-prof.on,#sf-story.on,#cm-rl.on'))document.documentElement.classList.remove('sf-bloque');
  document.removeEventListener('keydown',cmPostTouche,true);
  var r=CM.pvRetour; CM.pvRetour=null;
  // Les compteurs d'un mur ou d'Explorer suivent ce qui a changé ; le focus revient à la tuile de la dernière
  // publication vue (sinon à ce qui a ouvert la vue).
  if(currentView==='commu'&&(soc.onglet==='profil'||soc.onglet==='explorer')){
    var t=r&&r.closest&&r.closest('.cm-tuile');
    renderCommu();
    var t2=der&&document.querySelector('.cm-tuile[data-pid="'+CSS.escape(der)+'"]')||t&&t.dataset.pid&&document.querySelector('.cm-tuile[data-pid="'+CSS.escape(t.dataset.pid)+'"]');
    if(t2){r=t2;if(der&&t&&t.dataset.pid!==der)t2.scrollIntoView({block:'nearest'})}
  }
  if(r&&r.isConnected&&r.focus)try{r.focus({preventScroll:true})}catch(_){}
}

/* Le fil : les 120 dernières publications (les sections en demandent plus qu'autrefois), les profils publics, les
   partages ; sfCharger d'index.html, avec un mur déjà lu qui garde les mêmes objets que le fil. */
async function sfCharger(){
  if(sf.charge)return;
  sf.charge=true; soc.erreur='';
  var F=window.fbFns;
  var lire=async function(q){var snap=await F.getDocs(q);var l=[];snap.forEach(function(x){l.push(Object.assign({id:x.id,uid:x.id},x.data()))});return l};
  try{
    await socPublier().catch(function(){});
    var r=await Promise.all([
      lire(F.query(F.collection(window.fbDb,'posts'),F.orderBy('cree','desc'),F.limit(120))),
      lire(F.collection(window.fbDb,'public')).catch(function(){return []}),
      lire(F.collection(window.fbDb,'partage')).catch(function(){return null})
    ]);
    soc.posts=r[0].map(function(p){return Object.assign({},p,{uid:p.uid})});
    soc.public=r[1];
    if(r[2])soc.partage=r[2];
    soc.privs={};
    await Promise.all(soc.public.filter(function(u){return u.prive&&u.uid!==sfMoi()&&(u.autorises||[]).indexOf(sfMoi())>=0}).map(function(u){
      return F.getDoc(F.doc(window.fbDb,'prive',u.uid)).then(function(x){if(x.exists())soc.privs[u.uid]=x.data()}).catch(function(){});
    }));
  }catch(e){soc.erreur=e.code==='permission-denied'?'permission-denied':(e.message||'Erreur')}
  sf.charge=false; sf.nouveaux=false;
  Object.keys(CM.murs).forEach(function(u){if(CM.murs[u])CM.murs[u]=CM.murs[u].map(function(p){return (soc.posts||[]).find(function(x){return x.id===p.id})||p})});
  sfSurveiller();
  renderCommu();
  var q=document.getElementById('sf-q');
  if(q&&document.activeElement===q)sfChercher(q.value);
}
