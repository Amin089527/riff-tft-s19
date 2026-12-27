import {connect} from './opgg.mjs';
import {normalizeDecks,normalizeItems,normalizeChampions} from './normalize.mjs';
import {roster,recipes} from './catalog.mjs';

const DECKS='tft_list_meta_decks',HERO='tft_get_champion_item_build',ITEM='tft_list_champions_for_item',RECIPES='tft_list_item_combinations';
const hour=3600000, day=24*hour;
const clean=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const version=p=>{const m=/^19\.(\d{1,2})([a-z]?)$/.exec(p||'');return m?Number(m[1])*100+(m[2]?m[2].charCodeAt(0)-96:0):-1};
const codeOf=e=>['rate','auth','schema','missing-tool','parameters','rpc','upstream','version','large','tool','patch','coverage','season'].includes(e?.message)?e.message:'network';
const bad=s=>{throw Error(s)};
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
    gearChecked:s.gearChecked||null,gearError:s.gearError||null};
}
// One scheduled invocation does bounded work. Never request upstream data from a visitor route.
export async function advance(previous={},opts={}){
  const time=opts.time||Date.now(), deadline=Date.now()+(opts.budget||20600);
  if(previous.next>time&&!opts.force)return previous;
  const s=structuredClone(previous);
  s.gear ||= {};
  let remote;
  try{
    remote=await (opts.connect||connect)(fetch,deadline);
    if(!s.board||!s.job||time-(s.deckCheck||0)>=6*hour){
      const {patch,decks}=normalizeDecks(await remote.call(DECKS),roster);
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
      if(changed||(!s.job&&(!s.gearChecked||time-s.gearChecked>=day||s.gearError))){
        const front=new Set(unique.flatMap(d=>[d.carry,...d.units]));
        const list=roster.slice().sort((a,b)=>Number(front.has(b.name))-Number(front.has(a.name))).map(c=>c.key);
        s.job={patch,mode:'hero',list,i:0,ok:0,failed:0};s.gearError=null;
      }
    }
    const job=s.job;
    if(job){
      const rest=()=>deadline-Date.now()>1300;
      const promote=(name,rows)=>{
        if(rows.length<3||!rows.every(r=>Object.hasOwn(recipes,r[0])))return false;
        s.gear[name]={patch:job.patch,rows,at:time};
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
        const m=extractItemIds(await remote.call(RECIPES),remote.itemIds);
        if(process.env.GITHUB_ACTIONS)console.log('Matched recipes',Object.keys(m).length,'supported',Object.values(m).filter(id=>remote.itemIds?.includes(id)).length);
        job.list=Object.entries(m);
        job.i=0;job.rows={};job.mode=job.list.length?'item':'done';
      }
      if(job.mode==='item'){
        for(let k=0;k<8&&job.i<job.list.length&&rest();k++){
          const [item,id]=job.list[job.i];
          try{
            const r=normalizeChampions(await remote.call(ITEM,{item_id:id}),roster);
            if(r.patch===job.patch)for(const [name,...scores] of r.rows)(job.rows[name]||=[]).push([item,...scores]);
          }catch(e){if(!['tool','schema','rpc'].includes(e.message))throw e}
          job.i++;
        }
        if(job.i>=job.list.length){
          for(const [name,rows] of Object.entries(job.rows))if(promote(name,rows.sort((a,b)=>b[3]-a[3])))job.ok++;
          job.mode='done';
        }
      }
      if(job.mode==='done'){
        s.gearError=job.ok===roster.length?null:job.ok?'partial':'unavailable';
        s.gearChecked=time;delete s.job;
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

