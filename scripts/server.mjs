import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.mp4':'video/mp4','.svg':'image/svg+xml','.pdf':'application/pdf'};
const server = http.createServer(async(req,res)=>{
 try {
  const url = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const asset = url.startsWith('/sequence') || url.startsWith('/media/') || url.startsWith('/documents/');
  const file = path.resolve(root, (asset && !process.argv[2] ? 'public/' : '') + (url === '/' ? 'index.html' : url.slice(1)));
  if(!file.startsWith(root + path.sep)) throw Error();
  const info = await stat(file);
  if(!info.isFile()) throw Error();
  const headers = {
   'Content-Type': types[path.extname(file)] || 'application/octet-stream',
   'Cache-Control': asset ? 'public, max-age=86400' : 'no-cache',
   'Accept-Ranges': 'bytes',
  };
  let start = 0;
  let end = info.size - 1;
  const range = req.headers.range;
  if (range) {
   const match = /^bytes=(\d*)-(\d*)$/.exec(range);
   if (match) {
    const [, first, last] = match;
    start = first ? Number(first) : last ? Math.max(0, info.size - Number(last)) : info.size;
    if (first && last) end = Math.min(end, Number(last));
   }
   if (!match || start > end || start >= info.size) {
    res.writeHead(416, {'Content-Range': `bytes */${info.size}`});
    res.end();
    return;
   }
   headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
  }
  headers['Content-Length'] = end - start + 1;
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === 'HEAD' || info.size === 0) res.end();
  else createReadStream(file, {start, end}).on('error', () => res.destroy()).pipe(res);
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
