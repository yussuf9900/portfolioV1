import http from 'node:http';
import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.mp4':'video/mp4','.svg':'image/svg+xml','.pdf':'application/pdf'};
const server = http.createServer(async(req,res)=>{
 try {
  const url = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const asset = url.startsWith('/sequence') || url.startsWith('/media/') || url.startsWith('/documents/');
  const localUrl = !process.argv[2] && /^\/vendor\/three\.(module|core)\.js$/.test(url) ? url.replace('/vendor/', '/node_modules/three/build/') : url;
  const file = path.resolve(root, (asset && !process.argv[2] ? 'public/' : '') + (url === '/' ? 'index.html' : localUrl.slice(1)));
  if(!file.startsWith(root + path.sep)) throw Error();
  const info = await stat(file);
  if(!info.isFile()) throw Error();
  res.writeHead(200,{'Content-Type':types[path.extname(file)] || 'application/octet-stream','Cache-Control': asset ? 'public, max-age=86400' : 'no-cache'});
  res.end(await readFile(file));
 } catch {res.writeHead(404); res.end('Not found');}
});
let port = 5173;
server.on('error', error => {
 if (error.code === 'EADDRINUSE' && port < 5193) {
  console.log(`Port ${port} occupé, essai sur ${port + 1}…`);
  port++;
  server.listen(port, '0.0.0.0');
 } else {
  console.error(`Impossible de démarrer le portfolio : ${error.message}`);
  process.exitCode = 1;
 }
});
server.on('listening', () => console.log(`Portfolio : http://localhost:${port}`));
server.listen(port, '0.0.0.0');
