import {mkdir,readFile,writeFile,appendFile,rename} from 'node:fs/promises';
import {advance,displayState} from '../lib/refresh.mjs';
import {roster,recipes} from '../lib/catalog.mjs';
import {verifyReports} from '../lib/master.mjs';
if(process.env.GITHUB_EVENT_NAME==='push')await verifyReports();
const dataPath='public/api/current.json';
const cacheFile='.cache/state.json';
const origin=process.env.PAGES_URL;
const time=Date.now();
const deadline=time+600000;
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function lastSaved(){
  let state={};
  try{state=JSON.parse(await readFile(cacheFile,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
  if(!origin)return state;
  const root=new URL(origin);
  if(root.protocol!=='https:'||!root.hostname.endsWith('.github.io'))return state;
  const url=new URL(root.pathname.replace(/\/?$/,'/')+'api/current.json',root.origin);
  try{
    const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'});
    if(res.status===404)return state;
    if(!res.ok)throw Error('HTTP '+res.status);
    const s=await res.json();
    if(!s?.board)return state;
    if(!state.board||s.board.at>state.board.at)state={board:s.board,gear:s.gear||{},deckCheck:s.deckCheck,builds:s.builds||{},buildChecked:s.buildChecked,gearChecked:s.gearChecked,gearError:s.gearError,pairs:state.pairs};
    if(s.pairTime&&(!state.pairs||s.pairTime>state.pairs.at)){
      const resp=await fetch(new URL('pairs.json',url),{redirect:'error',signal:AbortSignal.timeout(14000),cache:'no-store'});
      if(resp.ok){
        const saved=await resp.json();
        if(saved?.heroes&&saved?.at===s.pairTime)state.pairs=saved;
      }
    }
    return state;
  }catch(err){
    if(!state.board&&process.env.GITHUB_EVENT_NAME==='schedule')throw Error('Cannot confirm previous data. Skipping deployment to preserve last version.');
    console.warn('Previous public state not available. Using local cache or bundled snapshot.');
    return state;
  }
}
await mkdir('.cache',{recursive:true});await mkdir('public/api',{recursive:true});
let state=await lastSaved();
let passes=0;
do{
  const next=await advance(state,{force:true,budget:Math.min(75000,deadline-Date.now())});
  state=next;
  await writeFile(cacheFile+'.tmp',JSON.stringify(state));await rename(cacheFile+'.tmp',cacheFile);
  if(!state.job||state.error)break;
  await sleep(1000);
}while(++passes<20&&Date.now()+5000<deadline);
const display=displayState(state);
const count=Object.values(display.gear).filter(r=>r.patch===display.board?.patch).length;
const measured=Object.values(display.gear).filter(r=>r.source==='opgg-item'&&r.observedDuring===display.board?.patch);
const builds=Object.values(display.builds).filter(rs=>rs[0]?.observedDuring===display.board?.patch);
const heroes=new Set(roster.map(h=>h.name));
for(const [n,r] of Object.entries(display.gear)){
 if(!heroes.has(n)||!Array.isArray(r.rows)||r.rows.some(row=>!Object.hasOwn(recipes,row[0])))throw Error('Invalid item data');
}
const triples=Object.values(state.pairs?.heroes||{}).flat();
const badges=triples.filter(r=>r.slice(0,3).some(x=>x.startsWith('@')));
const guards=badges.filter(r=>r.slice(0,3).includes('@保鑣'));
if(triples.length){
  display.pairTime=state.pairs.at;
  await writeFile('public/api/pairs.json',JSON.stringify(state.pairs));
}
if(display.board&&!triples.length&&process.env.GITHUB_EVENT_NAME==='schedule')throw Error('Missing equipment index. Retain previous release.');
await writeFile(dataPath,JSON.stringify(display));
// Pages may cache same-named assets longer than the data feed. Give each
// source deployment a stable revision, including when the next run is scheduled.
const revision=process.env.GITHUB_SHA;
if(/^[0-9a-f]{40}$/.test(revision||'')){
  const html=await readFile('public/index.html','utf8');
  const revised=html.replace(/((?:href|src)="[\w.-]+\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,
    (_,asset)=>asset+'?v='+revision.slice(0,12)+'"');
  if(!revised.includes('live.js?v='))throw Error('Missing versioned stats script');
  await writeFile('public/index.html',revised);
}
const notes=[
  '# RIFF · S19',
  '上次檢查（UTC） '+new Date(state.lastCheck).toISOString(),
  '陣容版本 '+(display.board?.patch||'內建 19.2b')+' ｜自動取得 '+(display.board?.decks?.length||0)+' 套',
  '同版單件裝備統計 '+count+' / '+roster.length+' 位英雄',
  '單件統計（未標版號） '+measured.length+' 位英雄，共 '+measured.reduce((n,r)=>n+r.rows.length,0)+' 筆',
  '三件套統計（未標版號） '+builds.length+' 位英雄，共 '+builds.reduce((n,r)=>n+r.length,0)+' 組',
  '裝備查詢 '+triples.length+' 組，含轉職 '+badges.length+' 組、保鑣 '+guards.length+' 組。保鑣達 100 場 '+guards.filter(r=>r[3]>=100).length+' 組。單徽章資料 '+Object.keys(state.pairs?.holders||{}).length+' 種。',
  '同步狀態 '+(display.error||display.gearError||(display.progress?'分批處理中':'已完成'))
].join('\n\n');
console.log(notes);
if(display.error||display.gearError)console.log('::warning::Incomplete OP.GG reply. The site keeps the last verified data for missing entries.');
if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,notes+'\n');

