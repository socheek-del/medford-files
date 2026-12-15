import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {portraits} from '../src/portraits.mjs';

const files = {
  '/': ['index.html','text/html'],
  '/src/style.css': ['src/style.css','text/css'],
  '/src/app.mjs': ['src/app.mjs','text/javascript'],
  '/src/data.mjs': ['src/data.mjs','text/javascript'],
  '/src/model.mjs': ['src/model.mjs','text/javascript'],
  '/src/archive.mjs': ['src/archive.mjs','text/javascript'],
  '/src/credits.mjs': ['src/credits.mjs','text/javascript'],
  '/src/expanded.mjs': ['src/expanded.mjs','text/javascript'],
  '/src/portraits.mjs': ['src/portraits.mjs','text/javascript'],
};
const host = process.env.MEDFORD_HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 4173);
const root = new URL('../', import.meta.url);
const server = createServer(async (request,response) => {
  const pathname = (request.url ?? '').split('?')[0];
  const photo = /^\/assets\/portraits\/([a-z0-9-]+)\.jpg$/.exec(pathname);
  const file = Object.hasOwn(files,pathname) ? files[pathname] :
    photo && Object.hasOwn(portraits,photo[1]) ? [pathname.slice(1),'image/jpeg'] : null;
  if (!file) {
    response.writeHead(404).end('Page unavailable');
    return;
  }
  try {
    const body = await readFile(new URL(file[0],root));
    response.writeHead(200,{'Content-Type': photo ? file[1] : file[1] + '; charset=utf-8'}).end(body);
  } catch {
    response.writeHead(500).end('File unavailable');
  }
});
server.listen(port,host,() => {
  const {address,port: boundPort} = server.address();
  const urlHost = address.includes(':') ? `[${address}]` : address;
  console.log(`Medford Files at http://${urlHost}:${boundPort}/`);
});
