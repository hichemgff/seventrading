// Un petit serveur des pages de vente, comme Vercel : la racine du dépôt, /vente/ → vente/index.html.
import http from 'http'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const T={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
export function serveur(port){return http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';
  const f=path.join(R,u);if(!f.startsWith(R+path.sep)||!/^\/(vente|pass-art)\//.test(u)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end('404')}
  r.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f))}).listen(port)}
if(process.argv[1]===fileURLToPath(import.meta.url)){serveur(+process.argv[2]||8490);console.log('http://localhost:'+(+process.argv[2]||8490)+'/vente/')}
