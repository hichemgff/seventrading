/* ═══ LA RÉSERVE DES CRÉATEURS (préfixe psa) ═══
   Demande de l'utilisateur, 31 octobre 2026 : « mets les Mint’or au max pour hichemgff@gmail.com et eyniss.bouzned@gmail.com, pour
   qu'on puisse payer tout et que je puisse tout tester ». Sur ces deux comptes seulement (l'adresse Gmail lue sans ses points ni
   son « +étiquette »), le solde de Mint’or remonte à PSA_MAX dès qu'il passe sous PSA_SEUIL : une ligne au Grand Livre, « Réserve
   des créateurs (essais) », et l'écriture du Pass comme pour toute récompense. Les Mint’or ne sont jamais publiés (psPublic) : les
   autres membres n'en voient rien ; l'alpha, la gloire et le Classement ne bougent pas. */
var PSA_MAX=1000000, PSA_SEUIL=500000, PSA_COMPTES=['hichemgff@gmail.com','eynissbouzned@gmail.com'];
function psaCompte(){
  var e=String((typeof currentUser!=='undefined'&&currentUser&&currentUser.email)||'').trim().toLowerCase();
  var m=/^([^@+]+)(?:\+[^@]*)?@(?:gmail|googlemail)\.com$/.exec(e);
  if(m)e=m[1].replace(/\./g,'')+'@gmail.com';
  return !!e&&PSA_COMPTES.indexOf(e)>=0;
}
function psaRemplir(P){
  // Jamais sur les données d'un membre qu'un admin regarde (la vue admin) : seulement sur son propre Pass.
  if(!P||!psaCompte()||(typeof adminVueActive==='function'&&adminVueActive()))return false;
  var dr=Number(P.dr)||0;
  if(dr>=PSA_SEUIL)return false;
  psDonner(P,{dr:PSA_MAX-dr},'Réserve des créateurs (essais)','createurs');
  if(typeof psPeut==='function'&&psPeut())psSauver();
  return true;
}
(function(){
  if(typeof psEtat!=='function')return;
  var avant=psEtat;
  psEtat=function(d){
    var P=avant.apply(this,arguments);
    try{psaRemplir(P)}catch(e){console.error('pass, réserve des créateurs :',e)}
    return P;
  };
})();
