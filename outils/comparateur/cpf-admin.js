/* ═══ ADMIN : les fiches des prop firms ═══
   Une firme = un document firmes/{id}. On édite une copie de travail ;
   « Enregistrer » l'écrit d'un coup, met majLe à jour et garde une copie
   dans firmesHisto pour pouvoir revenir en arrière. Tant que Firestore est
   vide, le premier enregistrement y publie d'abord toutes les données de
   départ : le comparateur lit soit Firestore en entier, soit rien. */
var cpfAdm={onglet:'comptes',edit:null,id:'',sec:'infos',pE:0,pF:0,msg:'',msgT:'',sale:false,histo:null,occupe:false};
var CPF_REGLES_FS='match /firmes/{id} {\n  allow read: if request.auth != null;\n  allow write: if request.auth != null\n    && request.auth.token.email in [\'hichemgff@gmail.com\', \'eyniss.bouzned@gmail.com\'];\n}\nmatch /firmesHisto/{id} {\n  allow read, write: if request.auth != null\n    && request.auth.token.email in [\'hichemgff@gmail.com\', \'eyniss.bouzned@gmail.com\'];\n}';

function cpfAdmOnglet(o){
  cpfAdm.onglet=o;
  document.querySelectorAll('.cpf-adm-tabs button').forEach(function(b){b.classList.toggle('on',b.dataset.o===o)});
  var a=document.getElementById('admin-host'), c=document.getElementById('cpf-adm');
  if(a)a.style.display=o==='comptes'?'':'none';
  if(c)c.style.display=o==='firmes'?'':'none';
  cpfAdmRender();
}
function cpfAdmCopie(x){return JSON.parse(JSON.stringify(x))}
function cpfAdmMsg(t,type){cpfAdm.msg=t;cpfAdm.msgT=type||'ok';cpfAdmRender()}
function cpfAdmRender(){
  var host=document.getElementById('cpf-adm');
  if(!host||cpfAdm.onglet!=='firmes')return;
  if(typeof adminAutorise==='function'&&!adminAutorise()){host.innerHTML='';return}
  cpfCharger();
  host.innerHTML='<div class="cpf-adm" data-casse="non">'+(cpfAdm.edit?cpfAdmEditeur():cpfAdmListe())+'</div>';
}
function cpfAdmEtat(){
  var n=(cpfDonnees().firmes||[]).length;
  if(cpf.err==='permission-denied')return '<div class="cpf-adm-alert bad"><b>Firestore refuse la lecture de la collection « firmes ».</b><p>Le comparateur tourne sur les données de départ intégrées à la page. Pour pouvoir enregistrer, ajoute ces règles dans la console Firebase (Firestore → Règles) :</p><pre>'+esc(CPF_REGLES_FS)+'</pre><button type="button" class="cpf-btn ghost" onclick="cpfCopierTexte(CPF_REGLES_FS)">Copier les règles</button></div>';
  if(cpf.err)return '<div class="cpf-adm-alert bad"><b>Erreur de lecture :</b> '+esc(cpf.err)+'</div>';
  if(cpf.src==='firestore')return '<div class="cpf-adm-alert ok"><b>Données en ligne</b> · '+n+' firme'+(n>1?'s':'')+' dans Firestore. Chaque enregistrement est visible tout de suite dans le comparateur, sans redéploiement.</div>';
  return '<div class="cpf-adm-alert warn"><b>Firestore est encore vide.</b> Le comparateur affiche les '+n+' firmes de départ intégrées à la page (relevé du '+esc(cpfDateFr(cpfDonnees().releve))+'). Publie-les pour pouvoir les modifier ; le premier enregistrement le fait aussi automatiquement.'
    +'<div><button type="button" class="cpf-btn gold" onclick="cpfAdmPublierTout()"'+(cpfAdm.occupe?' disabled':'')+'>Publier les données de départ</button></div></div>';
}
function cpfCopierTexte(t){try{navigator.clipboard.writeText(t);if(typeof sfToast==='function')sfToast('Copié')}catch(e){}}
function cpfAdmListe(){
  var F=cpfFirmes(true), auj=cpfAujourdhui();
  return '<div class="cpf-adm-h"><div><h3>Prop firms du comparateur</h3><p>Une fiche par firme : infos, promo, règles, textes du guide, formules d’évaluation et formules financées.</p></div>'
    +'<div class="cpf-adm-acts"><button type="button" class="cpf-btn gold" onclick="cpfAdmNouvelle()">+ Nouvelle firme</button>'
    +'<button type="button" class="cpf-btn ghost" onclick="cpfAdmExport()">Exporter (JSON)</button>'
    +'<label class="cpf-btn ghost">Importer (JSON)<input type="file" accept="application/json,.json" hidden onchange="cpfAdmImport(this.files[0]);this.value=\'\'"></label>'
    +'<button type="button" class="cpf-btn ghost" onclick="cpfCharger(true)">↻ Recharger</button></div></div>'
    +cpfAdmEtat()+(cpfAdm.msg?'<div class="cpf-adm-alert '+cpfAdm.msgT+'">'+esc(cpfAdm.msg)+'</div>':'')
    +'<div class="cpf-adm-t"><div class="cpf-adm-tr th"><span>Firme</span><span>Publiée</span><span>Éval</span><span>Financé</span><span>Promo</span><span>Mise à jour</span><span></span></div>'
    +F.map(function(f){
      var nE=(f.evals||[]).reduce(function(n,p){return n+(p.tailles||[]).length},0), nF=(f.finances||[]).reduce(function(n,p){return n+(p.tailles||[]).length},0);
      var pr=cpfPromoFirme(f), age=f.majLe?Math.round((Date.parse(auj)-Date.parse(f.majLe))/864e5):999;
      return '<div class="cpf-adm-tr">'
        +'<span class="cpf-adm-f">'+cpfLogo(f,'sm')+'<b>'+esc(f.nom)+'</b><small>'+esc(f.id)+'</small></span>'
        +'<span><label class="cpf-tgl"><input type="checkbox" '+(f.publie!==false?'checked':'')+' onchange="cpfAdmPublier(\''+cpfJs(f.id)+'\',this.checked)"'+(cpf.src!=='firestore'?' disabled title="Publie d’abord les données de départ"':'')+'><span></span></label></span>'
        +'<span>'+(f.evals||[]).length+' formules · '+nE+'</span><span>'+(f.finances||[]).length+' formules · '+nF+'</span>'
        +'<span>'+(pr?'<b class="cpf-code mini">'+esc(pr.code||'sans code')+'</b> '+esc(pr.remises[0]||''):'<span class="cpf-mu">—</span>')+'</span>'
        +'<span class="'+(age>60?'cpf-old':'')+'">'+(f.majLe?esc(cpfDateCourte(f.majLe)):'—')+(age>60?' · à revérifier':'')+'</span>'
        +'<span><button type="button" class="cpf-btn dark" onclick="cpfAdmOuvrir(\''+cpfJs(f.id)+'\')">Modifier</button></span></div>';
    }).join('')+'</div>'
    +'<p class="cpf-adm-n">Règles Firestore attendues : lecture pour tout compte connecté, écriture pour l’admin seul. <button type="button" class="cpf-lien" onclick="cpfCopierTexte(CPF_REGLES_FS)">Copier les règles</button></p>';
}

/* ─── Éditeur ─── */
function cpfAdmOuvrir(id){
  var f=cpfFirme(id); if(!f)return;
  cpfAdm.edit=cpfAdmCopie(f); cpfAdm.id=id; cpfAdm.sec='infos'; cpfAdm.pE=0; cpfAdm.pF=0; cpfAdm.sale=false; cpfAdm.msg=''; cpfAdm.histo=null;
  cpfAdmNorm(cpfAdm.edit); cpfAdmRender(); window.scrollTo(0,0);
}
function cpfAdmNorm(f){
  f.guide=Object.assign({accroche:'',intro:'',pour:[],contre:[],pourQui:'',majs:[],faq:[]},f.guide||{});
  ['evals','finances','styles','commissions','paysInterdits','support'].forEach(function(k){if(!Array.isArray(f[k]))f[k]=[]});
  f.trust=Object.assign({note:null,avis:null,url:''},f.trust||{});
}
function cpfAdmNouvelle(){
  var id=prompt('Identifiant court de la firme (lettres et chiffres, ex. « tradeday ») :');
  id=String(id||'').toLowerCase().replace(/[^a-z0-9-]/g,'');
  if(!id)return;
  if(cpfFirme(id)){alert('Cette firme existe déjà.');return}
  var f={id:id,nom:id.charAt(0).toUpperCase()+id.slice(1),publie:false,ordre:(cpfDonnees().firmes||[]).length,logo:'',pays:'US',paysNom:'États-Unis',annee:null,
    site:'',lien:'',faq:'',support:[],trust:{note:null,avis:null,url:''},scalping:'',styles:[],comptesMax:'',inactivite:'',flat:'',commissions:[],paysInterdits:[],
    guide:{},majLe:cpfAujourdhui(),source:'Saisi dans l’admin Minotor.',
    evals:[{id:'standard',nom:'Standard',type:'eval',note:null,avis:'',tailles:[cpfAdmLigneE(50000)]}],
    finances:[{id:'standard',nom:'Standard',tailles:[cpfAdmLigneF(50000)]}]};
  cpfAdmNorm(f); cpfAdm.edit=f; cpfAdm.id=''; cpfAdm.sec='infos'; cpfAdm.sale=true; cpfAdm.msg=''; cpfAdmRender();
}
function cpfAdmLigneE(t){return {t:t,prix:null,promo:null,code:'',remise:'',fin:'',activation:0,ddType:'EOD',dd:null,objectif:null,constance:null,jours:null,dll:null,sizing:'',licence:'',plateformes:[],comptesMax:null,bonds:false}}
function cpfAdmLigneF(t){return {t:t,coherence:'Aucune',buffer:'Aucun',dll:'Aucune',sizing:'Non',frequence:'',ddType:'EOD',dd:null,split:'90/10',modele:'fixed_cap',cap:'',news:'Autorisées'}}
function cpfAdmFermer(){
  if(cpfAdm.sale&&!confirm('Quitter sans enregistrer les modifications ?'))return;
  cpfAdm.edit=null;cpfAdm.sale=false;cpfAdmRender();
}
function cpfAdmGet(o,p){return p.split('.').reduce(function(x,k){return x==null?x:x[k]},o)}
function cpfAdmSetP(o,p,v){var k=p.split('.'),last=k.pop(),x=k.reduce(function(a,b){return a[b]},o);x[last]=v}
function cpfAdmVal(el,type){
  if(type==='b')return el.checked;
  var v=el.value;
  if(type==='n'){v=String(v).replace(',','.').trim();return v===''?null:(isNaN(+v)?null:+v)}
  if(type==='l')return String(v).split('\n').map(function(x){return x.trim()}).filter(Boolean);
  return v;
}
function cpfAdmSet(p,el,type,redessine){
  cpfAdmSetP(cpfAdm.edit,p,cpfAdmVal(el,type));
  cpfAdmSale(); if(redessine)cpfAdmRender();
}
function cpfAdmSale(){
  cpfAdm.sale=true;
  var b=document.getElementById('cpf-adm-etat'); if(b){b.textContent='Modifications non enregistrées';b.className='cpf-adm-sale on'}
}
function cpfAdmChamp(lab,p,type,opts){
  opts=opts||{}; var v=cpfAdmGet(cpfAdm.edit,p);
  var on='oninput="cpfAdmSet(\''+p+'\',this,\''+(type||'t')+'\')"';
  var inp;
  if(type==='b')inp='<label class="cpf-tgl"><input type="checkbox" '+(v?'checked':'')+' onchange="cpfAdmSet(\''+p+'\',this,\'b\')"><span></span>'+esc(opts.txt||'')+'</label>';
  else if(type==='area'||type==='l')inp='<textarea rows="'+(opts.rows||4)+'" '+on.replace("'area'","'t'")+' placeholder="'+esc(opts.ph||'')+'">'+esc(type==='l'?(v||[]).join('\n'):(v||''))+'</textarea>';
  else if(opts.sel)inp='<select onchange="cpfAdmSet(\''+p+'\',this,\''+(type||'t')+'\')">'+opts.sel.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(v)===String(o[0])?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select>';
  else inp='<input type="'+(type==='n'?'text':'text')+'" '+(type==='n'?'inputmode="decimal" ':'')+'value="'+esc(v==null?'':v)+'" '+on+' placeholder="'+esc(opts.ph||'')+'"'+(opts.ro?' readonly':'')+'>';
  return '<label class="cpf-f'+(opts.large?' large':'')+'"><span>'+esc(lab)+(opts.aide?'<em>'+esc(opts.aide)+'</em>':'')+'</span>'+inp+'</label>';
}
function cpfAdmEditeur(){
  var f=cpfAdm.edit;
  var secs=[['infos','Infos'],['promo','Promo & liens'],['regles','Règles & styles'],['guide','Textes du guide'],['evals','Évaluations'],['fin','Financé'],['histo','Historique']];
  var corps={infos:cpfAdmInfos,promo:cpfAdmPromo,regles:cpfAdmRegles,guide:cpfAdmGuide,evals:cpfAdmEvals,fin:cpfAdmFin,histo:cpfAdmHisto}[cpfAdm.sec]();
  return '<div class="cpf-adm-ed">'
    +'<div class="cpf-adm-edh"><button type="button" class="cpf-back" onclick="cpfAdmFermer()">← Firmes</button>'
      +cpfLogo(f,'md')+'<div><h3>'+esc(f.nom||'Nouvelle firme')+'</h3><span id="cpf-adm-etat" class="cpf-adm-sale'+(cpfAdm.sale?' on':'')+'">'+(cpfAdm.sale?'Modifications non enregistrées':'À jour'+(f.majLe?' · '+esc(cpfDateFr(f.majLe)):''))+'</span></div>'
      +'<div class="cpf-adm-acts">'
        +'<button type="button" class="cpf-btn ghost" onclick="cpfAdmApercu()">Aperçu du guide</button>'
        +(cpfAdm.id?'<button type="button" class="cpf-btn ghost danger" onclick="cpfAdmSupprimer()">Supprimer</button>':'')
        +'<button type="button" class="cpf-btn gold" onclick="cpfAdmEnregistrer()"'+(cpfAdm.occupe?' disabled':'')+'>'+(cpfAdm.occupe?'Enregistrement…':'Enregistrer')+'</button>'
      +'</div></div>'
    +(cpfAdm.msg?'<div class="cpf-adm-alert '+cpfAdm.msgT+'">'+esc(cpfAdm.msg)+'</div>':'')
    +'<div class="cpf-adm-secs">'+secs.map(function(s){return '<button type="button" class="'+(cpfAdm.sec===s[0]?'on':'')+'" onclick="cpfAdm.sec=\''+s[0]+'\';cpfAdm.msg=\'\';cpfAdmRender()">'+s[1]+'</button>'}).join('')+'</div>'
    +'<div class="cpf-adm-body">'+corps+'</div></div>';
}
function cpfAdmInfos(){
  var f=cpfAdm.edit;
  return '<div class="cpf-adm-grid">'
    +cpfAdmChamp('Nom affiché','nom')
    +cpfAdmChamp('Identifiant','id','t',{ro:!!cpfAdm.id,aide:cpfAdm.id?'fixe une fois créé':'lettres et chiffres'})
    +cpfAdmChamp('Publiée dans le comparateur','publie','b',{txt:'Visible par les membres'})
    +cpfAdmChamp('Ordre d’affichage','ordre','n')
    +'<div class="cpf-f"><span>Logo<em>carré, fond transparent de préférence</em></span><div class="cpf-adm-logo">'+cpfLogo(f,'lg')
      +'<label class="cpf-btn ghost">Choisir une image<input type="file" accept="image/*" hidden onchange="cpfAdmLogo(this.files[0])"></label>'
      +(f.logo?'<button type="button" class="cpf-btn ghost" onclick="cpfAdm.edit.logo=\'\';cpfAdmSale();cpfAdmRender()">Retirer</button>':'')+'</div></div>'
    +cpfAdmChamp('Pays (code)','pays','t',{ph:'US',aide:'2 lettres, pour le drapeau'})
    +cpfAdmChamp('Pays (nom)','paysNom','t',{ph:'États-Unis'})
    +cpfAdmChamp('Année de création','annee','n')
    +cpfAdmChamp('Note Trustpilot','trust.note','n',{ph:'4.6'})
    +cpfAdmChamp('Nombre d’avis Trustpilot','trust.avis','n')
    +cpfAdmChamp('Lien Trustpilot','trust.url','t',{large:true})
    +cpfAdmChamp('Comptes max','comptesMax','t',{ph:'5 simultanés',large:true})
    +cpfAdmChamp('Heure de clôture (Paris)','flat','t',{ph:'22h50'})
    +cpfAdmChamp('Inactivité','inactivite','t',{large:true,ph:'30 jours sans activité : compte fermé'})
    +cpfAdmChamp('Scalping (précision)','scalping','t',{large:true,ph:'Max 50 % des profits sur des trades de moins de 5 s'})
    +cpfAdmChamp('Source des données','source','t',{large:true})
    +cpfAdmChamp('Date de mise à jour','majLe','t',{ph:'AAAA-MM-JJ',aide:'mise à jour automatiquement à l’enregistrement'})
  +'</div>';
}
function cpfAdmLogo(file){
  if(!file)return;
  var r=new FileReader();
  r.onload=function(){
    var im=new Image();
    im.onload=function(){
      var c=document.createElement('canvas'),N=96;c.width=c.height=N;
      var x=c.getContext('2d'),s=Math.min(N/im.width,N/im.height),w=im.width*s,h=im.height*s;
      x.drawImage(im,(N-w)/2,(N-h)/2,w,h);
      cpfAdm.edit.logo=c.toDataURL('image/png');cpfAdmSale();cpfAdmRender();
    };
    im.src=r.result;
  };
  r.readAsDataURL(file);
}
function cpfAdmPromo(){
  var f=cpfAdm.edit, E=f.evals||[];
  return '<div class="cpf-adm-grid">'
    +cpfAdmChamp('Site officiel','site','t',{large:true,ph:'https://…'})
    +cpfAdmChamp('Lien d’affiliation','lien','t',{large:true,aide:'remplace le site sur les boutons quand il est rempli'})
    +cpfAdmChamp('FAQ officielle','faq','t',{large:true})
  +'</div>'
  +'<h4>Support</h4>'+cpfAdmListeObj('support',[['l','Libellé'],['u','Lien']],{l:'',u:''})
  +'<h4>Appliquer une promo officielle</h4><p class="cpf-adm-n">Calcule le prix remisé de chaque taille à partir du prix public. Tu peux ensuite ajuster ligne par ligne dans « Évaluations ».</p>'
  +'<div class="cpf-adm-promo"><label class="cpf-f"><span>Code</span><input id="cpf-pr-code" placeholder="SAVENOW (vide = sans code)"></label>'
    +'<label class="cpf-f"><span>Remise %</span><input id="cpf-pr-pct" inputmode="decimal" placeholder="40"></label>'
    +'<label class="cpf-f"><span>Fin</span><input id="cpf-pr-fin" placeholder="31/10"></label>'
    +'<div class="cpf-f large"><span>Formules concernées</span><div class="cpf-adm-chk">'+E.map(function(p,i){return '<label><input type="checkbox" class="cpf-pr-p" value="'+i+'" checked>'+esc(p.nom)+'</label>'}).join('')+'</div></div>'
    +'<div class="cpf-adm-acts"><button type="button" class="cpf-btn gold" onclick="cpfAdmPromoAppliquer()">Appliquer</button><button type="button" class="cpf-btn ghost" onclick="cpfAdmPromoRetirer()">Retirer la promo des formules cochées</button></div></div>';
}
function cpfAdmPromoSel(){return [].slice.call(document.querySelectorAll('.cpf-pr-p:checked')).map(function(x){return +x.value})}
function cpfAdmPromoAppliquer(){
  var code=document.getElementById('cpf-pr-code').value.trim(), pct=parseFloat(String(document.getElementById('cpf-pr-pct').value).replace(',','.')), fin=document.getElementById('cpf-pr-fin').value.trim();
  if(!(pct>0&&pct<100)){alert('Indique une remise entre 1 et 99 %.');return}
  var n=0;cpfAdmPromoSel().forEach(function(i){(cpfAdm.edit.evals[i].tailles||[]).forEach(function(l){
    if(l.prix==null)return; l.promo=Math.round(l.prix*(1-pct/100)*100)/100; l.code=code; l.remise=(pct%1?pct:Math.round(pct))+'%'; l.fin=fin; n++;
  })});
  cpfAdmSale(); cpfAdmMsg('Promo appliquée à '+n+' compte'+(n>1?'s':'')+'. Pense à enregistrer.');
}
function cpfAdmPromoRetirer(){
  cpfAdmPromoSel().forEach(function(i){(cpfAdm.edit.evals[i].tailles||[]).forEach(function(l){l.promo=null;l.code='';l.remise='';l.fin=''})});
  cpfAdmSale(); cpfAdmMsg('Promo retirée. Pense à enregistrer.');
}
function cpfAdmListeObj(cle,cols,vide){
  var L=cpfAdmGet(cpfAdm.edit,cle)||[];
  return '<div class="cpf-adm-lo">'+L.map(function(x,i){
    return '<div class="cpf-adm-lor">'+cols.map(function(c){
      var p=cle+'.'+i+'.'+c[0], v=x[c[0]];
      if(c[2]==='sel')return '<select aria-label="'+esc(c[1])+'" onchange="cpfAdmSet(\''+p+'\',this,\'t\')">'+c[3].map(function(o){return '<option value="'+o[0]+'"'+(v===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select>';
      if(c[2]==='area')return '<textarea rows="2" placeholder="'+esc(c[1])+'" oninput="cpfAdmSet(\''+p+'\',this,\'t\')">'+esc(v||'')+'</textarea>';
      return '<input aria-label="'+esc(c[1])+'" placeholder="'+esc(c[1])+'" value="'+esc(v==null?'':v)+'" '+(c[2]==='n'?'inputmode="decimal" ':'')+'oninput="cpfAdmSet(\''+p+'\',this,\''+(c[2]==='n'?'n':'t')+'\')">';
    }).join('')
    +'<span class="cpf-adm-mv"><button type="button" onclick="cpfAdmBouge(\''+cle+'\','+i+',-1)" aria-label="Monter">↑</button><button type="button" onclick="cpfAdmBouge(\''+cle+'\','+i+',1)" aria-label="Descendre">↓</button><button type="button" onclick="cpfAdmRetire(\''+cle+'\','+i+')" aria-label="Supprimer">×</button></span></div>';
  }).join('')+'<button type="button" class="cpf-btn ghost" onclick="cpfAdmAjoute(\''+cle+'\','+esc(JSON.stringify(vide)).replace(/"/g,'&quot;')+')">+ Ajouter</button></div>';
}
function cpfAdmAjoute(cle,vide){var L=cpfAdmGet(cpfAdm.edit,cle);L.push(cpfAdmCopie(vide));cpfAdmSale();cpfAdmRender()}
function cpfAdmRetire(cle,i){cpfAdmGet(cpfAdm.edit,cle).splice(i,1);cpfAdmSale();cpfAdmRender()}
function cpfAdmBouge(cle,i,d){var L=cpfAdmGet(cpfAdm.edit,cle),j=i+d;if(j<0||j>=L.length)return;var t=L[i];L[i]=L[j];L[j]=t;cpfAdmSale();cpfAdmRender()}
function cpfAdmRegles(){
  return '<h4>Styles de trading</h4><p class="cpf-adm-n">Le libellé, l’état, le badge affiché et une précision facultative (affichée dans le guide).</p>'
    +cpfAdmListeObj('styles',[['l','Style (ex. Scalping)'],['s','État','sel',[['ok','OK'],['surveille','Surveillé'],['condition','Conditionné'],['interdit','Interdit']]],['t','Badge (ex. Autorisé)'],['d','Précision','area']],{l:'',s:'ok',t:'',d:''})
    +'<h4>Commissions (aller-retour par contrat)</h4>'
    +cpfAdmListeObj('commissions',[['c','Classe (ex. Indices)'],['p','Prix $','n'],['s','Contrats (ex. ES, NQ…)']],{c:'',p:null,s:''})
    +'<h4>Pays exclus</h4><div class="cpf-adm-grid">'+cpfAdmChamp('Un pays par ligne','paysInterdits','l',{rows:8,large:true})+'</div>';
}
function cpfAdmGuide(){
  var f=cpfAdm.edit, A=cpfPourContreAuto(f), txt=function(h){var d=document.createElement('div');d.innerHTML=h;return d.textContent};
  return '<p class="cpf-adm-n">Laisse un champ vide pour garder le texte écrit automatiquement à partir des données (affiché en gris dans le champ).</p><div class="cpf-adm-grid">'
    +cpfAdmChamp('Accroche (sous le nom)','guide.accroche','t',{large:true,ph:'Toutes les règles de '+f.nom+' décryptées en français…'})
    +cpfAdmChamp('Présentation','guide.intro','area',{large:true,rows:6,ph:txt(cpfIntroAuto(f).replace('</p><p>','\n\n'))})
    +cpfAdmChamp('Points forts (un par ligne)','guide.pour','l',{large:true,rows:6,ph:A.pour.join('\n')})
    +cpfAdmChamp('Points faibles (un par ligne)','guide.contre','l',{large:true,rows:6,ph:A.contre.join('\n')})
    +cpfAdmChamp('À qui s’adresse la firme','guide.pourQui','area',{large:true,rows:4,ph:cpfPourQuiAuto(f).join('\n')})
  +'</div><h4>Mises à jour récentes</h4>'+cpfAdmListeObj('guide.majs',[['d','Date AAAA-MM-JJ'],['t','Ce qui a changé','area']],{d:cpfAujourdhui(),t:''})
  +'<h4>Questions fréquentes (en plus des questions automatiques)</h4>'+cpfAdmListeObj('guide.faq',[['q','Question'],['r','Réponse','area']],{q:'',r:''});
}
var CPF_COLS_E=[['t','Taille','n',80],['prix','Prix public $','n',90],['promo','Prix promo $','n',90],['code','Code','t',90],['remise','Remise','t',70],['fin','Fin (jj/mm)','t',80],
  ['activation','Activation $','n',84],['ddType','Type DD','sel',90,[['EOD','EOD'],['TRAIL','TRAIL'],['STATIC','STATIC'],['INTRADAY','INTRADAY']]],['dd','Drawdown $','n',90],['objectif','Objectif $','n',90],
  ['constance','Constance %','n',84],['jours','Jours min','n',70],['dll','DLL $','n',80],['sizing','Sizing','t',150],['licence','Licence fournie','t',200],['plateformes','Plateformes','plat',230],['comptesMax','Comptes max','n',74],['bonds','Bonds','b',60],['note','Note /10 (si ≠ formule)','n',96]];
var CPF_COLS_F=[['t','Taille','n',80],['coherence','Cohérence','t',150],['buffer','Buffer','t',190],['dll','DLL financé','t',160],['sizing','Sizing différent','t',170],['frequence','Fréquence','t',200],
  ['ddType','Type DD','sel',90,[['EOD','EOD'],['TRAIL','TRAIL'],['STATIC','STATIC']]],['dd','Drawdown $','n',90],['split','Profit split','t',170],['modele','Modèle','sel',150,Object.keys(CPF_MODELES).map(function(k){return [k,CPF_MODELES[k]]})],['cap','Payout cap','t',170],['news','News','t',170]];
function cpfAdmPlans(cle,idx,cols,extra){
  var f=cpfAdm.edit, P=f[cle]||[], i=Math.min(idx,Math.max(0,P.length-1)), p=P[i];
  var ik=cle==='evals'?'pE':'pF';
  var h='<div class="cpf-adm-plans">'+P.map(function(x,k){return '<button type="button" class="'+(k===i?'on':'')+'" onclick="cpfAdm.'+ik+'='+k+';cpfAdmRender()">'+esc(x.nom||'Sans nom')+'<i>'+(x.tailles||[]).length+'</i></button>'}).join('')
    +'<button type="button" class="plus" onclick="cpfAdmPlanAjout(\''+cle+'\')">+ Formule</button></div>';
  if(!p)return h+'<p class="cpf-adm-n">Aucune formule.</p>';
  var base=cle+'.'+i;
  h+='<div class="cpf-adm-grid">'+cpfAdmChamp('Nom de la formule',base+'.nom')+extra(base)
    +'<div class="cpf-adm-acts"><button type="button" class="cpf-btn ghost" onclick="cpfAdmPlanDup(\''+cle+'\','+i+')">Dupliquer la formule</button>'
    +'<button type="button" class="cpf-btn ghost" onclick="cpfAdmPlanBouge(\''+cle+'\','+i+',-1)">← Déplacer</button><button type="button" class="cpf-btn ghost" onclick="cpfAdmPlanBouge(\''+cle+'\','+i+',1)">Déplacer →</button>'
    +'<button type="button" class="cpf-btn ghost danger" onclick="cpfAdmPlanSuppr(\''+cle+'\','+i+')">Supprimer la formule</button></div></div>';
  var plats=Object.keys(cpfDonnees().plateformes||{});
  h+='<div class="cpf-adm-gw"><table class="cpf-adm-gr"><thead><tr>'+cols.map(function(c){
    return '<th style="min-width:'+c[3]+'px">'+esc(c[1])+(c[0]!=='t'?'<button type="button" title="Recopier la première ligne dans toute la colonne" onclick="cpfAdmRemplir(\''+base+'\',\''+c[0]+'\')">⇣</button>':'')+'</th>';
  }).join('')+'<th></th></tr></thead><tbody>'
  +(p.tailles||[]).map(function(l,r){
    var lp=base+'.tailles.'+r;
    return '<tr>'+cols.map(function(c){
      var v=l[c[0]], pp=lp+'.'+c[0];
      if(c[2]==='sel')return '<td><select onchange="cpfAdmSet(\''+pp+'\',this,\'t\')">'+c[4].map(function(o){return '<option value="'+o[0]+'"'+(v===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></td>';
      if(c[2]==='b')return '<td class="c"><input type="checkbox" '+(v?'checked':'')+' onchange="cpfAdmSet(\''+pp+'\',this,\'b\')"></td>';
      if(c[2]==='plat')return '<td><div class="cpf-adm-pl">'+plats.map(function(id){var on=(v||[]).indexOf(id)>=0;
        return '<button type="button" class="'+(on?'on':'')+'" onclick="cpfAdmPlat(\''+lp+'\',\''+cpfJs(id)+'\')">'+esc(cpfPlateforme(id).nom.split(' ')[0])+'</button>'}).join('')+'</div></td>';
      return '<td><input value="'+esc(v==null?'':v)+'" '+(c[2]==='n'?'inputmode="decimal" class="n" ':'')+'oninput="cpfAdmSet(\''+pp+'\',this,\''+(c[2]==='n'?'n':'t')+'\')"></td>';
    }).join('')+'<td class="cpf-adm-mv"><button type="button" title="Dupliquer la ligne" onclick="cpfAdmLigneDup(\''+base+'\','+r+')">⧉</button><button type="button" title="Supprimer la ligne" onclick="cpfAdmLigneSuppr(\''+base+'\','+r+')">×</button></td></tr>';
  }).join('')+'</tbody></table></div>'
  +'<div class="cpf-adm-acts"><button type="button" class="cpf-btn ghost" onclick="cpfAdmLigneAjout(\''+base+'\',\''+cle+'\')">+ Taille</button>'
  +'<span class="cpf-adm-n">⇣ en tête de colonne : recopie la valeur de la première ligne dans toutes les tailles.</span></div>';
  return h;
}
function cpfAdmEvals(){
  return cpfAdmPlans('evals',cpfAdm.pE,CPF_COLS_E,function(b){
    return cpfAdmChamp('Type',b+'.type','t',{sel:[['eval','Évaluation'],['direct','Direct (sans évaluation)']]})
      +cpfAdmChamp('Note Minotor /10',b+'.note','n',{aide:'vide = pas encore notée'})
      +cpfAdmChamp('Avis (affiché dans le guide)',b+'.avis','area',{large:true,rows:3});
  });
}
function cpfAdmFin(){return cpfAdmPlans('finances',cpfAdm.pF,CPF_COLS_F,function(){return ''})}
function cpfAdmSlug(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'formule'}
function cpfAdmPlanAjout(cle){
  var P=cpfAdm.edit[cle], n='Nouvelle formule';
  P.push(cle==='evals'?{id:cpfAdmSlug(n)+'-'+P.length,nom:n,type:'eval',note:null,avis:'',tailles:[cpfAdmLigneE(50000)]}:{id:cpfAdmSlug(n)+'-'+P.length,nom:n,tailles:[cpfAdmLigneF(50000)]});
  cpfAdm[cle==='evals'?'pE':'pF']=P.length-1; cpfAdmSale(); cpfAdmRender();
}
function cpfAdmPlanDup(cle,i){var P=cpfAdm.edit[cle],c=cpfAdmCopie(P[i]);c.nom+=' (copie)';c.id=cpfAdmSlug(c.nom)+'-'+P.length;P.splice(i+1,0,c);cpfAdm[cle==='evals'?'pE':'pF']=i+1;cpfAdmSale();cpfAdmRender()}
function cpfAdmPlanSuppr(cle,i){if(!confirm('Supprimer la formule « '+cpfAdm.edit[cle][i].nom+' » et toutes ses tailles ?'))return;cpfAdm.edit[cle].splice(i,1);cpfAdm[cle==='evals'?'pE':'pF']=0;cpfAdmSale();cpfAdmRender()}
function cpfAdmPlanBouge(cle,i,d){var P=cpfAdm.edit[cle],j=i+d;if(j<0||j>=P.length)return;var t=P[i];P[i]=P[j];P[j]=t;cpfAdm[cle==='evals'?'pE':'pF']=j;cpfAdmSale();cpfAdmRender()}
function cpfAdmLigneAjout(base,cle){var p=cpfAdmGet(cpfAdm.edit,base),T=p.tailles,last=T[T.length-1];
  var l=last?cpfAdmCopie(last):(cle==='evals'?cpfAdmLigneE(50000):cpfAdmLigneF(50000)); if(last)l.t=Math.min(300000,(last.t||0)+50000); T.push(l);cpfAdmSale();cpfAdmRender()}
function cpfAdmLigneDup(base,r){var T=cpfAdmGet(cpfAdm.edit,base).tailles;T.splice(r+1,0,cpfAdmCopie(T[r]));cpfAdmSale();cpfAdmRender()}
function cpfAdmLigneSuppr(base,r){cpfAdmGet(cpfAdm.edit,base).tailles.splice(r,1);cpfAdmSale();cpfAdmRender()}
function cpfAdmRemplir(base,k){var T=cpfAdmGet(cpfAdm.edit,base).tailles;if(!T.length)return;var v=T[0][k];T.forEach(function(l){l[k]=cpfAdmCopie(v===undefined?null:v)});cpfAdmSale();cpfAdmRender()}
function cpfAdmPlat(lp,id){var l=cpfAdmGet(cpfAdm.edit,lp),a=l.plateformes=l.plateformes||[],i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);cpfAdmSale();cpfAdmRender()}

/* ─── Aperçu, enregistrement, historique ─── */
function cpfAdmApercu(){
  var f=cpfAdm.edit, w=document.createElement('div');
  w.className='cpf-apercu';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML='<div class="cpf-apercu-b"><b>Aperçu de la fiche, non enregistrée</b><button type="button" class="cpf-btn gold" onclick="this.closest(\'.cpf-apercu\').remove()">Fermer l’aperçu</button></div><div class="cpf-zone cpf-apercu-c">'+cpfGuideHTML(f)+'</div>';
  document.body.appendChild(w);
}
function cpfAdmPropre(f){
  var c=cpfAdmCopie(f); delete c.id;
  c.ordre=Number(c.ordre)||0;
  (c.evals||[]).concat(c.finances||[]).forEach(function(p){p.id=cpfAdmSlug(p.id||p.nom);p.tailles=(p.tailles||[]).filter(function(l){return l.t})});
  return c;
}
async function cpfAdmEcrire(id,fiche){
  var F=window.fbFns; await F.setDoc(F.doc(window.fbDb,'firmes',id),fiche);
}
async function cpfAdmPublierTout(sauf){
  // Copie toutes les données de départ dans Firestore, puis la liste des plateformes.
  var D=CPF_DEPART;
  for(var i=0;i<D.firmes.length;i++){var f=D.firmes[i];if(sauf&&f.id===sauf)continue;await cpfAdmEcrire(f.id,cpfAdmPropre(f))}
  var F=window.fbFns; await F.setDoc(F.doc(window.fbDb,'firmes','_meta'),{plateformes:D.plateformes,releve:D.releve});
}
async function cpfAdmEnregistrer(){
  var f=cpfAdm.edit; if(!f||cpfAdm.occupe)return;
  var id=String(cpfAdm.id||f.id||'').toLowerCase().replace(/[^a-z0-9-]/g,'');
  if(!id){cpfAdmMsg('Il faut un identifiant.','bad');return}
  if(id==='_meta'){cpfAdmMsg('Cet identifiant est réservé.','bad');return}
  if(!cpfAdm.id&&cpfFirme(id)){cpfAdmMsg('Une firme porte déjà cet identifiant.','bad');return}
  f.majLe=cpfAujourdhui();
  cpfAdm.occupe=true; cpfAdmRender();
  try{
    if(cpf.src!=='firestore'){
      if(!confirm('Firestore est vide : les '+CPF_DEPART.firmes.length+' firmes de départ vont y être publiées avec ta modification. Continuer ?')){cpfAdm.occupe=false;cpfAdmRender();return}
      await cpfAdmPublierTout(id);
    }
    var fiche=cpfAdmPropre(f);
    await cpfAdmEcrire(id,fiche);
    try{var F=window.fbFns;await F.addDoc(F.collection(window.fbDb,'firmesHisto'),{id:id,date:Date.now(),par:(currentUser&&currentUser.email)||'',fiche:JSON.stringify(fiche)})}
    catch(e){console.warn('historique non écrit',e.code)}
    cpfAdm.id=id; cpfAdm.edit.id=id; cpfAdm.sale=false; cpfAdm.histo=null; cpfAdm.occupe=false;
    await cpfCharger(true);
    cpfAdmMsg('Enregistré. Le comparateur et le guide sont à jour.');
  }catch(e){
    cpfAdm.occupe=false;
    cpfAdmMsg(e.code==='permission-denied'?'Firestore refuse l’écriture : ajoute les règles de la collection « firmes » (bouton dans la liste des firmes).':'Erreur : '+(e.message||e),'bad');
  }
}
async function cpfAdmPublier(id,on){
  var f=cpfFirme(id); if(!f)return;
  try{var c=cpfAdmPropre(f);c.publie=on;await cpfAdmEcrire(id,c);await cpfCharger(true);cpfAdmMsg(f.nom+(on?' est visible dans le comparateur.':' est masquée du comparateur.'))}
  catch(e){cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
}
async function cpfAdmSupprimer(){
  var f=cpfAdm.edit; if(!cpfAdm.id||!confirm('Supprimer définitivement '+f.nom+' du comparateur ? (Une copie reste dans l’historique.)'))return;
  try{
    if(cpf.src!=='firestore')await cpfAdmPublierTout(cpfAdm.id);
    var F=window.fbFns;
    try{await F.addDoc(F.collection(window.fbDb,'firmesHisto'),{id:cpfAdm.id,date:Date.now(),par:(currentUser&&currentUser.email)||'',fiche:JSON.stringify(cpfAdmPropre(f)),supprime:true})}catch(e){}
    await F.deleteDoc(F.doc(window.fbDb,'firmes',cpfAdm.id));
    cpfAdm.edit=null; cpfAdm.sale=false; await cpfCharger(true); cpfAdmMsg(f.nom+' a été supprimée.');
  }catch(e){cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
}
function cpfAdmHisto(){
  if(!cpfAdm.id)return '<p class="cpf-adm-n">L’historique commence au premier enregistrement.</p>';
  if(!cpfAdm.histo){cpfAdmHistoCharger();return '<p class="cpf-adm-n">Chargement de l’historique…</p>'}
  if(cpfAdm.histo.err)return '<div class="cpf-adm-alert bad">Historique illisible : '+esc(cpfAdm.histo.err)+'</div>';
  var L=cpfAdm.histo.L;
  if(!L.length)return '<p class="cpf-adm-n">Aucune version enregistrée pour l’instant.</p>';
  return '<div class="cpf-adm-t">'+L.map(function(v,i){
    return '<div class="cpf-adm-tr h"><span><b>'+esc(new Date(v.date).toLocaleString('fr-FR',{timeZone:'Europe/Paris',dateStyle:'medium',timeStyle:'short'}))+'</b>'+(v.supprime?' · suppression':'')+'</span><span>'+esc(v.par||'')+'</span>'
      +'<span><button type="button" class="cpf-btn ghost" onclick="cpfAdmRestaurer('+i+')">Reprendre cette version</button></span></div>';
  }).join('')+'</div><p class="cpf-adm-n">« Reprendre » charge la version dans l’éditeur ; rien n’est écrit tant que tu n’enregistres pas.</p>';
}
async function cpfAdmHistoCharger(){
  try{
    var F=window.fbFns, s=await F.getDocs(F.collection(window.fbDb,'firmesHisto')), L=[];
    s.forEach(function(x){var v=x.data();if(v.id===cpfAdm.id)L.push(v)});
    L.sort(function(a,b){return b.date-a.date});
    cpfAdm.histo={L:L.slice(0,30)};
  }catch(e){cpfAdm.histo={err:e.code||String(e.message||e),L:[]}}
  if(cpfAdm.sec==='histo')cpfAdmRender();
}
function cpfAdmRestaurer(i){
  var v=cpfAdm.histo.L[i]; if(!v)return;
  try{var f=JSON.parse(v.fiche);f.id=cpfAdm.id;cpfAdmNorm(f);cpfAdm.edit=f;cpfAdm.sale=true;cpfAdm.sec='infos';cpfAdmMsg('Version du '+new Date(v.date).toLocaleString('fr-FR',{timeZone:'Europe/Paris'})+' chargée. Enregistre pour la remettre en ligne.')}
  catch(e){cpfAdmMsg('Version illisible.','bad')}
}
function cpfAdmExport(){
  var D=cpfDonnees(), blob=new Blob([JSON.stringify({version:1,releve:D.releve,plateformes:D.plateformes,firmes:cpfFirmes(true)},null,1)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='firmes-'+cpfAujourdhui()+'.json';document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function cpfAdmImport(file){
  if(!file)return;
  var r=new FileReader();
  r.onload=async function(){
    var D;try{D=JSON.parse(r.result)}catch(e){cpfAdmMsg('Fichier JSON illisible.','bad');return}
    var L=Array.isArray(D)?D:D.firmes?D.firmes:(D.id&&D.evals?[D]:[]);
    L=L.filter(function(f){return f&&f.id&&f.id!=='_meta'});
    if(!L.length){cpfAdmMsg('Aucune firme trouvée dans ce fichier.','bad');return}
    if(!confirm('Importer '+L.length+' firme'+(L.length>1?'s':'')+' ('+L.map(function(f){return f.nom||f.id}).join(', ')+') ? Les fiches du même identifiant seront remplacées.'))return;
    try{
      if(cpf.src!=='firestore')await cpfAdmPublierTout();
      for(var i=0;i<L.length;i++)await cpfAdmEcrire(String(L[i].id).toLowerCase().replace(/[^a-z0-9-]/g,''),cpfAdmPropre(L[i]));
      if(D.plateformes){var F=window.fbFns;await F.setDoc(F.doc(window.fbDb,'firmes','_meta'),{plateformes:D.plateformes,releve:D.releve||cpfAujourdhui()})}
      await cpfCharger(true); cpfAdmMsg(L.length+' firme'+(L.length>1?'s':'')+' importée'+(L.length>1?'s':'')+'.');
    }catch(e){cpfAdmMsg('Erreur : '+(e.code||e.message),'bad')}
  };
  r.readAsText(file);
}
