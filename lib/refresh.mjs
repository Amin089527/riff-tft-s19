import {roster} from './catalog.mjs';
import {identity,scoped,itemNames,report,parseBoard,parseHero} from './master.mjs';
const hour=3600000;
const version=p=>{
  const m=/^19\.(\d{1,2})([a-z]?)$/.exec(p||'');
  return m?Number(m[1])*100+(m[2]?m[2].charCodeAt(0)-96:0):-1;
};
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const code=e=>['schema','hero','rank','source','patch','upstream','rate','coverage','large','catalog'].includes(e?.message)?e.message:'network';
const empty=()=>({...identity,board:null,gear:{},builds:{}});
const only=(obj,valid)=>Object.fromEntries(Object.entries(obj||{}).filter(([,v])=>valid(v)));

// Apply the same rules to local cache, public recovery and visitor responses.
// Old snapshots and in-progress jobs have no proof of the selected lobby rank.
export function trustedState(s){
  const b=s?.board;
  if(!scoped(s)||!scoped(b)||version(b.patch)<0||!Number.isFinite(b.at)||!Array.isArray(b.decks)||b.decks.length<3)return empty();
  const gear=only(s.gear,x=>scoped(x)&&x.patch===b.patch&&Array.isArray(x.rows));
  const builds=only(s.builds,rows=>Array.isArray(rows)&&rows.length&&rows.every(x=>scoped(x)&&x.observedDuring===b.patch));
  const state={...identity,board:b,gear,builds,lastCheck:s.lastCheck,gearChecked:s.gearChecked,deckCheck:s.deckCheck,next:s.next,error:s.error,gearError:s.gearError};
  const p=s.pairs;
  if(scoped(p)&&p.schema===4&&p.observedDuring===b.patch&&Number.isFinite(p.at)&&p.heroes&&Object.keys(p.heroes).length&&(!s.pairTime||s.pairTime===p.at))state.pairs=p;
  return state;
}
export function displayState(s={}){
  const {pairs,next,...rest}=trustedState(s);
  if(!rest.board&&scoped(s)){rest.lastCheck=s.lastCheck;rest.error=s.error}
  if(pairs)rest.pairTime=pairs.at;
  return rest;
}

export async function advance(previous={},opts={}){
  const time=opts.time||Date.now(),fetchReport=opts.report||report;
  const current=trustedState(previous);
  if(scoped(previous)&&previous.next>time&&!opts.force&&(!previous.board||current.board))return current.board?current:previous;
  let state={...current,lastCheck:time,next:time+hour};
  try{
    const board=(opts.parseBoard||parseBoard)(await fetchReport());
    if(version(board.patch)<version(current.board?.patch||'19.2b'))throw Error('patch');
    if(board.patch!==current.board?.patch)state={...empty(),lastCheck:time,next:time+hour};
    state.board={...board,...identity,at:time};
    state.deckCheck=time;
    state.error=null;
    if(!opts.refreshGear&&state.pairs&&state.gearChecked>time-5*hour&&!state.gearError)return {...state,next:time+6*hour};

    const byId=await (opts.itemNames||itemNames)();
    const gear={},builds={},heroes={},holders={};
    const failures={},audit={builds:0,radiant:0};
    const list=[...roster].sort((a,b)=>Number(b.key==='DA_Mordekaiser19')-Number(a.key==='DA_Mordekaiser19'));
    const deadline=Date.now()+(opts.budget||480000);
    let read=0,consecutive=0;
    for(const {name,key} of list){
      if(Date.now()>deadline-18000)break;
      if(read&&opts.interval!==0)await wait(opts.interval??500);
      read++;
      try{
        const data=(opts.parseHero||parseHero)(await fetchReport(key),key,board.patch,byId,audit);
        if(data.rows.length<3)throw Error('coverage');
        gear[name]={...identity,patch:board.patch,at:time,rows:data.rows};
        if(data.builds.length)builds[name]=data.builds.map(b=>({...b,...identity,at:time,observedDuring:board.patch}));
        if(data.triples.length)heroes[name]=data.triples;
        for(const [badge,...row] of data.badges)(holders[badge]??=[]).push([name,...row]);
        consecutive=0;
      }catch(e){
        const reason=code(e);
        failures[reason]=(failures[reason]||0)+1;
        if(process.env.GITHUB_ACTIONS&&failures[reason]<=2)console.warn('Skipped Master+ report',key,reason,e.stack?.split('\n').slice(1,4).join(' '));
        if(reason==='rate'||++consecutive>=5)break;
      }
    }
    const n=Object.keys(gear).length,comboCount=Object.keys(heroes).length;
    if(process.env.GITHUB_ACTIONS&&!opts.report)console.log('MASTER+ equipment coverage',n,'of',roster.length,'with triples',comboCount,'checked',read,failures,'raw OP.GG builds',audit.builds,'raw Radiant',audit.radiant);
    // Publish the single-item and triple indexes together, never reuse an
    // unscoped legacy row to complete a sparse Master+ sample.
    if(!comboCount||(state.pairs&&comboCount<Math.ceil(Object.keys(state.pairs.heroes).length*.9))){
      state.gearError='unavailable';
      return state;
    }
    state.gear=gear;state.builds=builds;
    state.pairs={...identity,schema:4,observedDuring:board.patch,heroes,holders,at:time,audit};
    state.gearChecked=time;
    state.gearError=n===roster.length?null:'partial';
    if(!state.gearError)state.next=time+6*hour;
  }catch(e){
    state.error=code(e);
    if(process.env.GITHUB_ACTIONS)console.warn('Master+ refresh failed',state.error,e.stack?.split('\n').slice(1,4).join(' '));
  }
  return state;
}
