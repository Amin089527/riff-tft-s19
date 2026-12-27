import {connect} from './opgg.mjs';
import {normalizeDecks,normalizeItems,normalizeChampions,normalizeBuilds} from './normalize.mjs';
import {roster,recipes} from './catalog.mjs';
import {emblemMap,queryRows} from './paired.mjs';

const DECKS='tft_list_meta_decks',HERO='tft_get_champion_item_build',ITEM='tft_list_champions_for_item',RECIPES='tft_list_item_combinations';
// Leave a little tolerance for a late scheduled job and the time spent fetching items.
const hour=3600000, day=23*hour;
const clean=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const version=p=>{const m=/^19\.(\d{1,2})([a-z]?)$/.exec(p||'');return m?Number(m[1])*100+(m[2]?m[2].charCodeAt(0)-96:0):-1};
const codeOf=e=>['rate','auth','schema','missing-tool','parameters','rpc','upstream','version','large','tool','patch','coverage','season'].includes(e?.message)?e.message:'network';
const bad=s=>{throw Error(s)};
// This official single-item response has counts, but no patch field.
// Accept only the flat S19 response, never a build or an unlabelled wrapper.
export function measuredRows(data){
  if(!Array.isArray(data))return [];
  const byId=new Map(roster.map(h=>[h.key,h.name])), rows=new Map();
  const fields=['characterId','totalCount','winCount','top4Count','avgPlacement','winRate','top4Rate'];
  for(const row of data){
    if(!row||typeof row!=='object'||Object.keys(row).some(k=>!fields.includes(k)))continue;
    const {characterId,totalCount:n,winCount:w,top4Count:f,avgPlacement:avg,winRate,top4Rate}=row;
    const name=byId.get(characterId);
    if(!name||![n,w,f].every(Number.isSafeInteger)||n<1||w<0||w>f||f>n)continue;
    if(![winRate,top4Rate,avg].every(Number.isFinite)||avg<1||avg>8)continue;
    if(Math.abs(w/n-winRate)>0.00055||Math.abs(f/n-top4Rate)>0.00055)continue;
    if(rows.has(name))return [];
    rows.set(name,[name,+(100*f/n).toFixed(4),+(100*w/n).toFixed(4),n]);
  }
  return [...rows.values()];
}
function extractItemIds(data,allowed=[]){
  const ids={};
  function traverse(v,depth=0){
    if(!v||typeof v!=='object'||depth>10)return;
    if(Array.isArray(v)){v.forEach(x=>traverse(x,depth+1));return}
    if(Array.isArray(v.headers)&&Array.isArray(v.rows)){
      for(const row of v.rows)if(Array.isArray(row))traverse(Object.fromEntries(v.headers.map((k,i)=>[k,row[i]])),depth+1);
    }
    const id=v.apiName||v.api_name||v.itemId||v.item_id||v.id;
    const n=v.name||v.item_name||v.itemName;
    if(typeof id==='string'&&(/^(?:TFT(?:\d+)?_Item|DA)_[a-zA-Z0-9_]{2,110}$/i.test(id)||allowed.includes(id))&&!/(radiant|artifact|ornn|support|emblem)/i.test(id)){
      for(const [cn,r] of Object.entries(recipes))if(n===cn||clean(n)===clean(r.en))ids[cn]=id;
    }
    for(const child of Object.values(v))traverse(child,depth+1);
  }
  traverse(data);
  return ids;
}
export function displayState(s={}){
  return {lastCheck:s.lastCheck||null,deckCheck:s.deckCheck||null,error:s.error||null,
    board:s.board||null,gear:s.gear||{},progress:s.job?{step:s.job.mode,done:s.job.i,total:s.job.list.length}:null,
    builds:s.builds||{},buildChecked:s.buildChecked||null,gearChecked:s.gearChecked||null,gearError:s.gearError||null};
}
// One scheduled invocation does bounded work. Never request upstream data from a visitor route.
export async function advance(previous={},opts={}){
  const time=opts.time||Date.now(), deadline=Date.now()+(opts.budget||20600);
  if(previous.next>time&&!opts.force)return previous;
  const s=structuredClone(previous);
  s.gear ||= {};
  let remote,rawDecks;
  try{
    remote=await (opts.connect||connect)(fetch,deadline);
    if(!s.board||!s.job||time-(s.deckCheck||0)>=6*hour){
      rawDecks=await remote.call(DECKS);
      const {patch,decks}=normalizeDecks(rawDecks,roster,s.deckItemIds||s.job?.byId);
      if(!patch)bad('patch');
      if(!patch.startsWith('19.'))bad('season');
      if(version(patch)<version(s.board?.patch||'19.2b'))bad('patch');
      const seen=new Set();
      const unique=decks.filter(d=>{
        const key=d.units.slice().sort().join('|');
        if(seen.has(key)||d.units.length<5||d.units.length+Number(d.units.includes('巴龍納什'))>10)return false;
        seen.add(key);return true;
      }).sort((a,b)=>a.avg-b.avg).slice(0,60);
      if(unique.length<3)bad('coverage');
      const changed=patch!==s.board?.patch;
      s.board={patch,decks:unique,at:time};
      s.deckCheck=time;
      const direct=remote.has(RECIPES)&&remote.has(ITEM);
      const withBuilds=direct&&remote.has(HERO)&&Array.isArray(remote.heroIds)&&remote.heroIds.length>0;
      const due=changed||!s.gearChecked||time-s.gearChecked>=day||s.gearError==='unavailable';
      if(changed||(!s.job&&(due||(withBuilds&&(!s.buildChecked||s.pairs?.observedDuring!==patch||s.pairs?.schema!==2))))){
        const front=new Set(unique.flatMap(d=>[d.carry,...d.units]));
        const list=roster.slice().sort((a,b)=>Number(front.has(b.name))-Number(front.has(a.name))).map(c=>c.key);
        s.job={patch,mode:direct?'prepare':'hero',list,i:0,ok:0,failed:0,withBuilds,skipItems:!due};
        if(due)s.gearError=null;
      }
    }
    const job=s.job;
    if(job){
      const rest=()=>deadline-Date.now()>1300;
      const promote=(name,rows,unversioned=false)=>{
        if(rows.length<3||!rows.every(r=>Object.hasOwn(recipes,r[0])))return false;
        s.gear[name]=unversioned?{patch:null,source:'opgg-item',observedDuring:job.patch,rows,at:time}:{patch:job.patch,rows,at:time};
        return true;
      };
      if(job.mode==='hero'){
        if(!remote.has(HERO))job.i=job.list.length;
        for(let k=0;k<10&&job.i<job.list.length&&rest();k++){
          const id=job.list[job.i], c=roster.find(h=>h.key===id);
          let valid=false;
          try{
            const r=normalizeItems(await remote.call(HERO,{champion_id:id}),recipes);
            valid=r.patch===job.patch&&promote(c.name,r.rows);
          }catch(e){if(!['tool','schema','rpc'].includes(e.message))throw e}
          if(valid)job.ok++;else job.failed++;
          job.i++;
          if(job.ok===0&&job.failed>=3){job.i=job.list.length;break}
        }
        if(job.i>=job.list.length){
          if(job.ok===0&&remote.has(RECIPES)&&remote.has(ITEM))job.mode='prepare';
          else job.mode='done';
        }
      }
      if(job.mode==='prepare'&&rest()){
        const catalog=await remote.call(RECIPES);
        if(catalog?.set!=null&&Number(catalog.set)!==19)bad('season');
        const m=extractItemIds(catalog,remote.itemIds);
        // Reuse the ordinary S19 item dictionary on later deck-only refreshes.
        if(Number(catalog?.set)===19&&Object.keys(m).length){
          s.deckItemIds=Object.fromEntries(Object.entries(m).map(([name,id])=>[id,name]));
          // The deck response precedes the catalog on a cold start. Resolve it
          // with the freshly verified aliases without fetching it again.
          if(rawDecks){
            const fresh=normalizeDecks(rawDecks,roster,s.deckItemIds).decks;
            for(const d of s.board.decks){
              const match=fresh.find(row=>row.units.join('|')===d.units.join('|'));
              if(match?.loadouts)d.loadouts=match.loadouts;
              else delete d.loadouts;
            }
          }
        }
        if(process.env.GITHUB_ACTIONS)console.log('Matched recipes',Object.keys(m).length,'supported',Object.values(m).filter(id=>remote.itemIds?.includes(id)).length);
        if(job.withBuilds){
          job.heroes=job.list.filter(id=>remote.heroIds.includes(id));
          job.byId=Object.fromEntries(Object.entries(m).map(([name,id])=>[id,name]));
        }
        job.list=job.skipItems?[]:Object.entries(m);
        if(job.withBuilds){
          const badges=emblemMap(catalog);
          job.pairMap={...job.byId,...badges};
          job.pairs={schema:2,observedDuring:job.patch,heroes:{},holders:{},at:time};
          for(const [id,name] of Object.entries(badges)){
            if(remote.itemIds?.includes(id))job.list.push([name,id]);
          }
          if(process.env.GITHUB_ACTIONS)console.log('Recognized emblems',Object.values(badges).join(' '));
        }
        job.i=0;job.rows={};job.measured={};job.mode=job.list.length?'item':'done';
      }
      if(job.mode==='item'){
        for(let k=0;k<8&&job.i<job.list.length&&rest();k++){
          const [item,id]=job.list[job.i];
          try{
            const data=await remote.call(ITEM,{item_id:id});
            if(item.startsWith('@')){
              const records=measuredRows(data);
              if(records.length)job.pairs.holders[item]=records;
            }else if(Array.isArray(data)&&remote.itemIds?.includes(id)){
              job.measured||={};
              for(const [name,...scores] of measuredRows(data))(job.measured[name]||=[]).push([item,...scores]);
            }else{
              const r=normalizeChampions(data,roster);
              if(r.patch===job.patch)for(const [name,...scores] of r.rows)(job.rows[name]||=[]).push([item,...scores]);
            }
          }catch(e){if(!['tool','schema','rpc'].includes(e.message))throw e}
          job.i++;
        }
        if(job.i>=job.list.length){
          for(const [name,rows] of Object.entries(job.rows))if(promote(name,rows.sort((a,b)=>b[3]-a[3])))job.ok++;
          for(const [name,rows] of Object.entries(job.measured||{})){
            if((job.rows[name]?.length||0)<3&&promote(name,rows.sort((a,b)=>b[3]-a[3]),true))job.ok++;
          }
          job.mode='done';
        }
      }
      if(job.mode==='done'){
        if(!job.skipItems){
          s.gearError=job.ok===roster.length?null:job.ok?'partial':'unavailable';
          s.gearChecked=time;
        }
        if(!job.withBuilds||!job.heroes?.length||!Object.keys(job.byId||{}).length)delete s.job;
        else{
          job.mode='builds';job.list=job.heroes;job.i=0;
          delete job.heroes;delete job.measured;delete job.rows;
          s.builds||={};
        }
      }
      if(job.mode==='builds'){
        for(let k=0;k<12&&job.i<job.list.length&&rest();k++){
          const id=job.list[job.i], c=roster.find(h=>h.key===id);
          try{
            const raw=await remote.call(HERO,{champion_id:id});
            if(job.pairs){
              const rows=queryRows(raw,id,job.pairMap);
              if(rows.length)job.pairs.heroes[c.name]=rows;
            }
            const builds=normalizeBuilds(raw,id,job.byId);
            if(builds.length)s.builds[c.name]=builds.map(b=>({...b,at:time,observedDuring:job.patch}));
          }catch(e){if(!['tool','schema','rpc','large'].includes(e.message))throw e}
          job.i++;
        }
        if(job.i>=job.list.length){
          if(job.pairs){
            const fresh=Object.keys(job.pairs.heroes).length;
            if(fresh>0&&(!s.pairs||fresh>=Math.ceil(job.list.length*0.9))){
              s.pairs=job.pairs;
            }
          }
          s.buildChecked=time;delete s.job;
        }
      }
    }
    s.error=null;s.next=time+(s.job?12*60000:6*hour);
  }catch(e){
    s.error=codeOf(e);
    s.next=time+(['schema','auth','version','parameters','missing-tool','season','patch','coverage'].includes(s.error)?6:1)*hour;
  }finally{if(remote?.close)await remote.close()}
  s.lastCheck=time;
  return s;
}

