// Strict static hosting for QA: directory redirects + index files, no SPA rewrite.
import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist');
const {base}=JSON.parse(await readFile(path.join(root,'deploy-meta.json'),'utf8'));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.txt':'text/plain'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  // Only this loopback QA server has a shutdown endpoint; it is never published.
  if(req.method==='POST'&&url.pathname===base+'__qa_shutdown'){
    res.writeHead(200).end('Stopping QA server');
    setTimeout(()=>{server.closeAllConnections();server.close(()=>process.exit(0));},100);
    return;
  }
  if(url.pathname===base.slice(0,-1)){res.writeHead(301,{Location:base+url.search}).end();return;}
  if(!url.pathname.startsWith(base)){res.writeHead(404).end('Outside site');return;}
  let target;
  try{target=path.resolve(root,decodeURIComponent(url.pathname.slice(base.length)));}catch{res.writeHead(400).end();return;}
  if(target!==root&&!target.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  try{
    if((await stat(target)).isDirectory()){
      if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search}).end();return;}
      target=path.join(target,'index.html');
    }
    const body=await readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store'}).end(body);
  }catch{res.writeHead(404,{'Content-Type':'text/html'}).end(await readFile(path.join(root,'404.html')));}
});
server.listen(5176,'127.0.0.1',()=>console.log(`Strict Pages preview: http://127.0.0.1:5176${base}`));
