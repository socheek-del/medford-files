import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const files = {
  '/': ['index.html','text/html'],
  '/src/style.css': ['src/style.css','text/css'],
  '/src/app.mjs': ['src/app.mjs','text/javascript'],
  '/src/data.mjs': ['src/data.mjs','text/javascript'],
  '/src/model.mjs': ['src/model.mjs','text/javascript'],
};
const port = Number(process.env.PORT ?? 4173);
const root = new URL('../', import.meta.url);
const server = createServer(async (request,response) => {
  const file = Object.hasOwn(files,request.url) && files[request.url];
  if (!file) {
    response.writeHead(404).end('Page unavailable');
    return;
  }
  try {
    const body = await readFile(new URL(file[0],root));
    response.writeHead(200,{'Content-Type': file[1] + '; charset=utf-8'}).end(body);
  } catch {
    response.writeHead(500).end('File unavailable');
  }
});
server.listen(port,'127.0.0.1',() => console.log(`Medford Files at http://127.0.0.1:${server.address().port}`));
