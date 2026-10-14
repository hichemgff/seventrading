// La commande des testeurs du panel (skill minotor-testeurs) : un geste dans la salle de test, puis ce qu'on voit.
//   node outils/tests/testeurs-nav.mjs <id> ouvrir ordinateur|telephone
//   node outils/tests/testeurs-nav.mjs <id> regarder | clic <n|"texte"> | survoler <n|"texte"> | ecrire <n|"texte"> <valeur>
//     | touche Entrée|Échap|Tab|Espace|Haut|Bas|Gauche|Droite | defiler [bas|haut|debut|fin|<n>] | fichier [<n>] releve-du-jour.csv
//     | tache <T> debut | tache <T> fin <ta réponse> | bilan | fermer
// La salle (testeurs-salle.mjs) doit tourner ; son port de commandes : TESTEURS_PORT (8791 par défaut).
import http from 'http';
const [id,cmd,...args]=process.argv.slice(2);
if(!id||!cmd){console.log('Usage : node outils/tests/testeurs-nav.mjs <id> <commande> [arguments]');process.exit(1)}
const req=http.request({host:'127.0.0.1',port:+(process.env.TESTEURS_PORT||8791),method:'POST',path:'/',headers:{'content-type':'application/json'},timeout:90000},res=>{
  let s='';res.setEncoding('utf8');res.on('data',c=>s+=c);res.on('end',()=>{process.stdout.write(s+'\n');if(res.statusCode!==200)process.exitCode=1})});
req.on('timeout',()=>{console.log('La salle de test met trop de temps à répondre : réessaie « regarder ».');req.destroy();process.exitCode=1});
req.on('error',e=>{console.log('La salle de test ne répond pas ('+e.code+') : elle n’est pas lancée.');process.exitCode=1});
req.end(JSON.stringify({id,cmd,args}));
