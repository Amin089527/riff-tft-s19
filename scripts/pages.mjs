import {special,isEquipment} from '../lib/equipment.mjs';
import {mkdir,readFile,writeFile,appendFile,rename,rm} from 'node:fs/promises';
import {advance,displayState,trustedState} from '../lib/refresh.mjs';
import {scoped} from '../lib/master.mjs';
import {roster} from '../lib/catalog.mjs';

const cacheFile='.cache/state.json';
const origin=process.env.PAGES_URL;
async function lastSaved(){
  let state=trustedState({});
  try{state=trustedState(JSON.parse(await readFile(cacheFile,'utf8')))}catch(e){if(e.code!=='ENOENT')console.warn('Skipping unreadable cache')}
  if(!origin)return state;
  const root=new URL(origin);
  if(root.protocol!=='https:'||!root.hostname.endsWith('.github.io'))return state;
  const url=new URL(root.pathname.replace(/\/?$/,'/')+'api/current.json',root.origin);
  async function read(target){
    const res=await fetch(target,{redirect:'error',signal:AbortSignal.timeout(12000),cache:'no-store'});
    if(!res.ok)throw Error('HTTP '+res.status);
    return res.json();
  }
  try{
    const s=await read(url);
    if(!scoped(s)||!scoped(s.board)||state.board?.at>=s.board.at&&state.pairs)return state;
    const recovered=trustedState(s);
    if(!recovered.board)return state;
    if(s.pairTime){
      const pair=state.pairs?.at===s.pairTime?state.pairs:await read(new URL('pairs.json?v='+s.pairTime,url));
      const complete=trustedState({...s,pairs:pair});
      if(complete.pairs&&(!state.board||state.board.at<=s.board.at))return complete;
    }
    return state.board?state:recovered;
  }catch{
    console.warn('No public Master+ snapshot recovered. Using verified local data if available.');
    return state;
  }
}
await mkdir('.cache',{recursive:true});await mkdir('public/api',{recursive:true});
const state=await advance(await lastSaved(),{force:true});
const display=displayState(state);
const heroes=new Set(roster.map(h=>h.name));
for(const [n,r] of Object.entries(display.gear)){
  if(!heroes.has(n)||!Array.isArray(r.rows)||r.rows.some(row=>!isEquipment(row[0])))throw Error('Invalid item data');
}
const triples=Object.values(state.pairs?.heroes||{}).flat();
const badges=triples.filter(r=>r.slice(0,3).some(x=>x.startsWith('@')));
const guards=badges.filter(r=>r.slice(0,3).includes('@保鑣'));
const morde=(state.pairs?.heroes?.['魔鬥凱薩']||[]).filter(r=>r.slice(0,3).includes('@殺戮者'));
const count=Object.keys(display.gear).length;
const countSpecial=(kind,rows)=>rows.filter(row=>row.slice(0,3).some(n=>special[n]?.kind===kind)).length;
const kaisa=(state.pairs?.heroes?.['凱莎']||[]).filter(r=>r.slice(0,3).includes('鬼索的狂暴之刃'));
for(const kind of ['artifact','radiant']){
  const stats=Object.values(display.gear).flatMap(g=>g.rows).filter(([name])=>special[name]?.kind===kind);
  const sample=kaisa.filter(r=>r.slice(0,3).some(n=>special[n]?.kind===kind));
  console.log('MASTER+',kind,'items',new Set(stats.map(r=>r[0])).size,'singles',stats.length,'triples',countSpecial(kind,triples),'凱莎＋鬼索',sample.length,JSON.stringify(sample.slice(0,2)));
  // OP.GG can supply Radiant singles but no Radiant builds at all.
  // Only allow that case if the unfiltered report confirms the absence.
  const singleOnly=kind==='radiant'&&state.pairs?.audit?.builds>0&&state.pairs.audit.radiant===0;
  if(process.env.GITHUB_ACTIONS&&(!stats.length||(!countSpecial(kind,triples)&&!singleOnly)))throw Error('Missing '+kind+' coverage; keeping previous deployment');
}
console.log('MASTER+ sample',JSON.stringify(morde.slice(0,2)));
if(process.env.GITHUB_ACTIONS&&(!display.board||!triples.length||count<Math.ceil(roster.length*.75))){
  throw Error('Incomplete Master+ dataset, previous deployment preserved. '+(display.error||display.gearError||'coverage'));
}
if(triples.length)await writeFile('public/api/pairs.json',JSON.stringify(state.pairs));
else await rm('public/api/pairs.json',{force:true});
await writeFile('public/api/current.json',JSON.stringify(display));
await writeFile(cacheFile+'.tmp',JSON.stringify(state));await rename(cacheFile+'.tmp',cacheFile);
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
  '# RIFF · S19 · OP.GG MASTER+',
  '上次檢查（UTC） '+new Date(state.lastCheck).toISOString(),
  '陣容版本 '+(display.board?.patch||'無可用資料')+' ｜全球大師以上積分對戰 '+(display.board?.decks?.length||0)+' 套',
  '同版單件裝備統計 '+count+' / '+roster.length+' 位英雄，共 '+Object.values(display.gear).reduce((n,r)=>n+r.rows.length,0)+' 筆',
  '有三件套統計的英雄 '+Object.keys(state.pairs?.heroes||{}).length+' 位',
  '裝備查詢 '+triples.length+' 組，含轉職 '+badges.length+' 組、保鑣 '+guards.length+' 組、單徽章 '+Object.keys(state.pairs?.holders||{}).length+' 種。',
  '三件套中含神器 '+countSpecial('artifact',triples)+' 組，含金裝 '+countSpecial('radiant',triples)+' 組。',
  '同步狀態 '+(display.error||display.gearError||'已完成')
].join('\n\n');
console.log(notes);
if(display.error||display.gearError)console.log('::warning::Incomplete OP.GG Master+ response. No other ranks were substituted.');
if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,notes+'\n');
