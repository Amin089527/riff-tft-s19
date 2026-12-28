import {specialIds,isEquipment} from './equipment.mjs';
import {roster,recipes} from './catalog.mjs';
import {queryRows,emblemMap,emblems} from './paired.mjs';
import {normalizeBuilds} from './normalize.mjs';
import {connect} from './opgg.mjs';

export const identity=Object.freeze({rank:'MASTER_PLUS',source:'OP.GG',region:'global'});
export const scoped=x=>x?.rank===identity.rank&&x.source===identity.source&&x.region===identity.region;
const base='https://op.gg/zh-tw/tft/meta-trends/';
const scope='region=global&tier=MASTER%2B';
const champions=new Map(roster.map(h=>[h.key,h.name]));
const fail=code=>{throw Error(code)};
const itemKey=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const byEnglish=new Map(Object.entries(recipes).map(([name,r])=>[itemKey(r.en),name]));
const ordinary=n=>Object.hasOwn(recipes,n)?n:n==='離子火花'?'Ionic Spark':null;

// The MCP catalog supplies names only. Neither an unranked measurement nor
// a deck grade from MCP is ever an input to the statistics pipeline.
export async function itemNames(){
  const lookup={};
  let remote;
  try{
    remote=await connect();
    const catalog=await remote.call('tft_list_item_combinations');
    if(Number(catalog?.set)!==19||!Array.isArray(catalog.data))fail('catalog');
    Object.assign(lookup,emblemMap(catalog));
    for(const {apiName:id,name} of catalog.data){
      if(typeof name!=='string'||!/^DA_[a-zA-Z0-9_]+$/.test(id)||/(?:Radiant|Component|Artifact|Emblem)/i.test(id))continue;
      const item=ordinary(name)||byEnglish.get(itemKey(name));
      if(item)lookup[id]=item;
    }
  }catch{console.warn('Catalog unavailable, using exact S19 names from the ranked report.')}
  finally{await remote?.close()}
  return lookup;
}
export async function report(key){
  if(key&&!champions.has(key))fail('hero');
  const path=key?'champion/'+key+'?detailsTab=builds&'+scope:'comps?'+scope;
  const res=await fetch(base+path,{headers:{'Accept-Language':'zh-TW','Accept':'text/html'},signal:AbortSignal.timeout(17000),redirect:'error'});
  if(!res.ok){await res.body?.cancel();fail(res.status===429?'rate':'upstream')}
  const html=await res.text();
  if(html.length>12000000)fail('large');
  return html;
}
const plain=s=>s.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"').trim();

// Read the public server-rendered JSON as data. Stream chunks may split
// inside a string, and individual fields may be in different records.
function fields(stream,name,open){
  const out=[],close=open==='{'?'}':']',token='"'+name+'":'+open;
  let start=0;
  while((start=stream.indexOf(token,start))>=0){
    start+=token.length-1;
    let quoted=false,depth=0;
    for(let i=start;i<stream.length;i++){
      const c=stream[i];
      if(quoted&&c==='\\'){i++;continue}
      if(c==='"'){quoted=!quoted;continue}
      if(quoted)continue;
      if(c===open)depth++;
      if(c===close&&--depth===0){
        try{out.push(JSON.parse(stream.slice(start,i+1)))}catch{fail('schema')}
        start=i;break;
      }
    }
    if(depth!==0||out.length>100)fail('schema');
    start++;
  }
  return out;
}
function one(values,code){
  if(!values.length||values.some(x=>JSON.stringify(x)!==JSON.stringify(values[0])))fail(code);
  return values[0];
}
function selected(html,path){
  const pieces=[];
  for(const match of html.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/gs)){
    const part=JSON.parse(match[1])[1];
    if(typeof part==='string')pieces.push(part);
  }
  const data=pieces.join('');
  if(!data.includes('"sourcePathname":"'+path+'"'))fail('source');
  const params=one(fields(data,'params','{').filter(v=>'game_tier' in v||'game_region' in v),'rank');
  if(params.game_tier!=='MASTER+'||params.game_region!=='global'||params.game_mode!=='RANKED_TFT')fail('rank');
  const patch=params.game_version;
  if(!/^19\.\d{1,2}[a-z]?$/.test(patch))fail('patch');
  const body=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const buttons=[];
  for(const [,attr,label] of body.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)){
    if(!attr.includes('role="combobox"'))continue;
    const name=attr.match(/aria-label="([^"]+)"/)?.[1];
    buttons.push([name,plain(label).replace(/\s+/g,'')]);
  }
  const ranks=buttons.filter(([name])=>/^段位(?:[:：]|$)/.test(name));
  if(ranks.length!==1||ranks[0][1]!=='大師+')fail('rank');
  return {body,patch,data,buttons};
}

export function parseBoard(html){
  const {body,patch,data}=selected(html,'/tft/meta-trends/comps');
  const f=one(fields(data,'filters','{').filter(v=>'tier' in v),'rank');
  const g=one(fields(data,'generation','{').filter(v=>'patch' in v),'patch');
  if(f.tier!=='MASTER+'||f.region!=='global'||f.window!==72)fail('rank');
  if(g.set!==19||g.patch!==patch||!plain(body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]||'').includes('（'+patch+'版本）'))fail('patch');
  const decks=[],seen=new Set();
  for(const [,article] of body.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)){
    const name=plain(article.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1]||'');
    if(!name||name.length>100)continue;
    const stats={};
    for(const [,key,value] of article.matchAll(/<dt\b[^>]*>([\s\S]*?)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g)){
      stats[plain(key)]=plain(value);
    }
    const percent=v=>/^\d{1,3}(?:\.\d+)?%$/.test(v)?Number(v.slice(0,-1)):NaN;
    const avg=Number(stats['平均排名']),top4=percent(stats['前四率']),win=percent(stats['勝率']);
    const games=Number(stats['場']?.replaceAll(',',''));
    if(!(avg>=1&&avg<=8&&win>=0&&win<=top4&&top4<=100&&Number.isSafeInteger(games)&&games>0))continue;
    const units=[],loadouts={};
    let valid=true,hero;
    for(const [,attrs,inner] of article.matchAll(/<a\b([^>]+)>([\s\S]*?)<\/a>/g)){
      const match=attrs.match(/href="\/zh-tw\/tft\/meta-trends\/(champion|item)\/([^?"]+)\?([^"]*)"/);
      if(!match)continue;
      const [,kind,id,query]=match,q=new URLSearchParams(query.replaceAll('&amp;','&'));
      if(q.get('tier')!=='MASTER+'||q.get('region')!=='global'){valid=false;break}
      if(kind==='champion'){
        hero=champions.get(id);
        if(!hero||units.includes(hero)){valid=false;break}
        units.push(hero);
      }else if(hero){
        const item=ordinary((attrs+' '+inner).match(/(?:aria-label|alt)="([^"]+)"/)?.[1]);
        if(item)(loadouts[hero]??=[]).push(item);
      }
    }
    if(!valid||units.length<5||units.length+Number(units.includes('巴龍納什'))>10||units.filter(n=>n.startsWith('阿卡莉')).length>1)continue;
    const signature=[...units].sort().join('|');
    if(seen.has(signature))continue;
    seen.add(signature);
    decks.push({name,avg,top4,win,games,units,carry:units[0],loadouts});
  }
  if(decks.length<3)fail('coverage');
  return {patch,decks:decks.sort((a,b)=>a.avg-b.avg)};
}

export function parseHero(html,key,patch,byId={},audit){
  if(!champions.has(key))fail('hero');
  const page=selected(html,'/tft/meta-trends/champion/'+key);
  const ctx=one(fields(page.data,'context','{').filter(v=>'tier' in v),'rank');
  if(ctx.region!=='global'||ctx.tier!=='MASTER+'||!(ctx.queueId==null||ctx.queueId===1100))fail('rank');
  if(ctx.season!==19||ctx.version!==patch||page.patch!==patch)fail('patch');
  for(const [name,v] of [['地區','全球'],['遊戲模式','積分對戰'],['更新版本',patch]]){
    if(!page.buttons.some(([k,val])=>k===name&&val===v))fail('rank');
  }
  // A low-cost unit may have a published single-item table and no listed
  // triples. Preserve the independent sample, without inferring any build.
  const get=name=>{
    const rows=fields(page.data,name,'[').filter(arr=>arr.length&&arr.some(r=>r?.itemNames));
    if(name==='builds'&&!rows.length)return [];
    return one(rows,'schema');
  };
  const singles=get('recommendations'),sets=get('builds');
  if([...singles,...sets].some(r=>r?.characterId!==key))fail('hero');
  if(audit){
    audit.builds+=sets.length;
    audit.radiant+=sets.filter(r=>Array.isArray(r.itemNames)&&r.itemNames.some(id=>typeof id==='string'&&/radiant/i.test(id))).length;
  }
  const ids={...byId,...specialIds};
  // Resolve ordinary items by their S19 key and unusual emblems by the
  // localized catalog name, never by an assumed trait based on the ID.
  for(const [,id,name] of page.data.matchAll(/"(?:key|apiName)":"(DA_[\w]+|TFT_Emblem_CHANGEME)","name":"([^"]{1,65})"/g)){
    if(id.endsWith('_Emblem')||id==='TFT_Emblem_CHANGEME'){
      const label=name.replace(/徽章$/,'').trim();
      if(name.endsWith('徽章')&&emblems.has(label)&&!ids[id])ids[id]='@'+label;
    }else if(ordinary(name)&&!ids[id])ids[id]=ordinary(name);
  }
  const rows=[],badges=[],seen=new Set();
  for(const r of singles){
    if(!Array.isArray(r.itemNames)||r.itemNames.length!==1)continue;
    const id=r.itemNames[0];
    if(typeof id!=='string')continue;
    if(!ids[id]&&/^DA_\w+$/.test(id)){
      const match=byEnglish.get(itemKey(id.slice(3)));
      if(match)ids[id]=match;
    }
    const item=ids[id],{itemCount:n,top4Count:f,winCount:w}=r;
    if(!item||(!isEquipment(item)&&!item.startsWith('@'))||seen.has(item)||![n,f,w].every(Number.isSafeInteger)||n<1||w<0||w>f||f>n||r.totalCount!==n||!Number.isSafeInteger(r.totalChampionCount)||r.totalChampionCount<n)continue;
    if(!Number.isFinite(r.winRate)||!Number.isFinite(r.top4Rate)||Math.abs(w/n-r.winRate)>.00051||Math.abs(f/n-r.top4Rate)>.00051)continue;
    seen.add(item);
    (item.startsWith('@')?badges:rows).push([item,+(100*f/n).toFixed(4),+(100*w/n).toFixed(4),n]);
  }
  const raw={data:sets.filter(r=>r.totalCount===r.itemCount&&Number.isFinite(r.winRate)&&Number.isFinite(r.top4Rate))};
  const equipment=Object.fromEntries(Object.entries(ids).filter(([,n])=>isEquipment(n)));
  return {rows,badges,triples:queryRows(raw,key,ids),builds:normalizeBuilds(raw,key,equipment)};
}
