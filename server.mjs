import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import {advance,displayState,trustedState} from './lib/refresh.mjs';
const cache=new URL('./.cache/',import.meta.url);
const saved=new URL('state.json',cache),tmp=new URL('state.tmp',cache);
let state={},running=false;
try{state=trustedState(JSON.parse(await readFile(saved,'utf8')))}catch(e){if(e.code!=='ENOENT')throw e}
async function tick(){
  if(running)return;
  running=true;
  try{
    if(state.next>Date.now())return;
    const next=await advance(state);
    if(next===state)return;
    await mkdir(cache,{recursive:true});
    await writeFile(tmp,JSON.stringify(next));await rename(tmp,saved);
    state=next;
    console.log('OP.GG',new Date().toISOString(),next.board?.patch||'snapshot',next.error||next.gearError||'ok');
  }catch(e){console.warn('Storage error',e.code||'write')}finally{running=false}
}
const types={js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',png:'image/png',webp:'image/webp',jpg:'image/jpeg'};
const server=http.createServer(async(req,res)=>{
  const end=(code,data,mime='text/plain')=>{res.writeHead(code,{'Content-Type':mime,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache','X-Robots-Tag':'noindex'});res.end(data)};
  try{
    if(!['HEAD','GET'].includes(req.method))return end(405,'Read only');
    const path=new URL(req.url,'http://localhost').pathname;
    if(path==='/api/current.json')return end(200,JSON.stringify(displayState(state)),'application/json');
    if(path==='/api/pairs.json'&&state.pairs)return end(200,JSON.stringify(state.pairs),'application/json');
    const file=path==='/'?'index.html':path.slice(1);
    if(!/^(?:(?:items|portraits)\/)?[A-Za-z0-9_-]+\.(js|html|css|png|jpg|webp|svg)$/.test(file))return end(404,'Not found');
    end(200,await readFile(new URL('./public/'+file,import.meta.url)),types[file.split('.').pop()]);
  }catch{end(404,'Not found')}
});
server.listen(Number(process.env.PORT)||8832,process.env.HOST||'127.0.0.1',async()=>{
  const addr='http://127.0.0.1:'+server.address().port;
  console.log('RIFF',addr);
  if(process.argv.includes('--smoke')){
    for(const path of ['/','/app.js','/api/current.json','/live.css','/items/guardbreaker.webp','/portraits/DA_Jax19.webp','/lib/catalog.mjs']){
      const r=await fetch(addr+path);console.log(path,r.status,(await r.arrayBuffer()).byteLength);
      if(r.status!==(path.startsWith('/lib/')?404:200))process.exitCode=1;
    }
    server.close();return;
  }
  void tick();setInterval(tick,900000);
});

