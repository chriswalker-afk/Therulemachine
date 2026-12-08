import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,relative,sep,extname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=resolve(fileURLToPath(new URL('../',import.meta.url)));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
export async function startServer(port=0){
 const server=createServer(async(req,res)=>{
  try{
   if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
   const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if(p==='/'){res.writeHead(302,{Location:'/game/index.html','Cache-Control':'no-store'});res.end();return}
   const path=p;
   const file=resolve(root,'.'+path),rel=relative(root,file),ext=extname(file);
   if(!['game','review','workbench','math'].includes(rel.split(sep)[0])||!types[ext]){res.writeHead(404);res.end();return}
   const bytes=await readFile(file);
   res.writeHead(200,{'Content-Type':types[ext],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:bytes);
  }catch{res.writeHead(404);res.end()}
 });
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok)});
 return {url:'http://127.0.0.1:'+server.address().port+'/',close:()=>new Promise((ok,fail)=>server.close(e=>e?fail(e):ok()))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const s=await startServer(4173);console.log('Open '+s.url+(process.argv.includes('--notebook')?'game/notebook.html':'')+' in your browser. Press Ctrl+C to stop.');
}
