import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.argv[2] || '.');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.mp4': 'video/mp4',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon'
};

const server = http.createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const asset =
      url.startsWith('/sequence') ||
      url.startsWith('/media/') ||
      url.startsWith('/documents/');
    const rel = url === '/' ? 'index.html' : url.slice(1);
    const file = path.resolve(root, (asset && !process.argv[2] ? 'public/' : '') + rel);
    if (!file.startsWith(root + path.sep)) throw new Error('Forbidden');
    const info = await stat(file);
    if (!info.isFile()) throw new Error('Not a file');
    res.writeHead(200, {
      'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': asset ? 'public, max-age=86400' : 'no-cache'
    });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

let port = Number(process.env.PORT) || 5173;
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
