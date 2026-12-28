import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,displayState,trustedState} from '../lib/refresh.mjs';
import {identity,scoped} from '../lib/master.mjs';
import {connect,decode,unwrap} from '../lib/opgg.mjs';
import {roster} from '../lib/catalog.mjs';
const time=Date.parse('2026-12-28T00:00Z');
const decks=Array.from({length:3},(_,i)=>({name:'guide'+i,units:roster.slice(i,i+6).map(c=>c.name),avg:4.17,win:17,top4:60,games:1000}));
const fixture=(patch='19.3')=>({
  time,interval:0,itemNames:async()=>({}),report:async key=>key,
  parseBoard:()=>({patch,decks}),
  parseHero:()=>({
    rows:['夜色緣界','鬼索的狂暴之刃','嗜血者'].map(item=>[item,60,10,100]),
    badges:[['@殺戮者',60,10,100]],
    triples:[['夜色緣界','鬼索的狂暴之刃','@殺戮者',359,212,75]],
    builds:[{items:['夜色緣界','鬼索的狂暴之刃','嗜血者'],games:250,win:20,top4:55}]
  })
});
const fail=reason=>()=>{throw Error(reason)};
test('every published measurement carries the validated scope and version',async()=>{
  const result=await advance({},fixture());
  const data=displayState(result);
  assert.ok([result,data,data.board,result.pairs,...Object.values(data.gear),...Object.values(data.builds).flat()].every(scoped));
  assert.equal(Object.keys(result.gear).length,94);
  assert.equal(result.pairs.holders['@殺戮者'].length,94);
  assert.deepEqual(result.pairs.heroes['魔鬥凱薩'][0].slice(3),[359,212,75]);
  assert.equal(data.board.patch,'19.3');
  assert.equal(data.pairTime,result.pairs.at);
  assert.equal(data.pairs,undefined);
  assert.equal(result.pairs.schema,4);
});
test('a hero with single items only is still covered without made-up triples',async()=>{
  const f=fixture();
  const state=await advance({},{...f,parseHero:key=>key==='DA_Gnar19'?{...f.parseHero(),triples:[],builds:[]}:f.parseHero()});
  assert.equal(state.gear['吶兒'].rows.length,3);
  assert.equal(state.pairs.heroes['吶兒'],undefined);
  assert.equal(state.builds['吶兒'],undefined);
  assert.equal(Object.keys(state.gear).length,94);
});
test('a legacy job, undated cache or lower-tier public snapshot cannot survive a failed refresh',async()=>{
  const good=await advance({},fixture());
  for(const rank of [undefined,'ALL','PLATINUM+','DIAMOND+']){
    for(const old of [{...good,rank},{...good,board:{...good.board,rank}}]){
      const input={...old,job:{mode:'item'},next:time+60000};
      const rejected=await advance(input,{...fixture(),report:fail('rank')});
      assert.equal(rejected.board,null);
      assert.equal(rejected.pairs,undefined);
      assert.deepEqual(rejected.gear,{});
      assert.deepEqual(displayState(input).builds,{});
      assert.equal(rejected.error,'rank');
    }
  }
});
test('cache restoration checks independent item, build and emblem scopes',async()=>{
  const s=await advance({},fixture());
  const name='魔鬥凱薩';
  s.gear[name].rank='ALL';
  s.builds[name][0].rank='DIAMOND+';
  s.pairs.rank='PLATINUM+';
  const filtered=trustedState(s);
  assert.ok(filtered.board);
  assert.equal(filtered.gear[name],undefined);
  assert.equal(filtered.builds[name],undefined);
  assert.equal(filtered.pairs,undefined);
  assert.equal(displayState(s).pairTime,undefined);
});
test('bad rank, upstream failure and version regression can retain only previously verified data',async()=>{
  const saved=await advance({},fixture('19.3b'));
  for(const reason of ['upstream','rank','patch','rate']){
    const after=await advance(saved,{...fixture(),force:true,report:fail(reason)});
    assert.deepEqual(after.board,saved.board);
    assert.equal(after.error,reason);
    assert.equal(after.pairs.observedDuring,'19.3b');
  }
  for(const patch of ['19.3','19.2b','20.1','']){
    const after=await advance(saved,{...fixture(patch),force:true});
    assert.equal(after.board.patch,'19.3b');
    assert.equal(after.error,'patch');
  }
});
test('a new patch never reuses old item data, even when requests fail',async()=>{
  const saved=await advance({},fixture());
  const after=await advance(saved,{...fixture('19.3b'),force:true,parseHero:fail('rank')});
  assert.equal(after.board.patch,'19.3b');
  assert.equal(after.gearError,'unavailable');
  assert.equal(after.pairs,undefined);
  assert.deepEqual(after.gear,{});
  assert.deepEqual(after.builds,{});
});
test('sparse or throttled responses cannot overwrite a complete same-patch sample',async()=>{
  const saved=await advance({},fixture());
  let requests=0;
  const after=await advance(saved,{...fixture(),force:true,refreshGear:true,parseHero:()=>{requests++;throw Error('rate')}});
  assert.equal(requests,1);
  assert.equal(after.gearError,'unavailable');
  assert.equal(after.pairs,saved.pairs);
  assert.deepEqual(after.gear,saved.gear);
});
test('scheduled refresh reuses same-patch equipment until due and refreshes on a new patch',async()=>{
  const first=await advance({},fixture());
  const next=await advance(first,{...fixture(),report:fail('rate')});
  assert.equal(next.lastCheck,first.lastCheck);
  assert.equal(next.error,null);
  const recent=await advance(first,{...fixture(),time:time+5000,force:true,itemNames:fail('catalog')});
  assert.equal(recent.pairs.at,time);
  assert.equal(recent.error,null);
  const changed=await advance(first,{...fixture('19.3b'),time:time+5000,force:true});
  assert.equal(changed.pairs.at,time+5000);
  assert.equal(changed.pairs.observedDuring,'19.3b');
  assert.ok(Object.values(changed.gear).every(x=>x.patch==='19.3b'));
  const due=await advance(first,{...fixture(),time:time+7*3600000});
  assert.equal(due.pairs.at,time+7*3600000);
});
test('OP.GG transport supports event-stream, session and MCP response types',async()=>{
 const data='event: message\n'+'data: '+JSON.stringify({id:5,result:{x:41}})+'\n\n';
 assert.equal((await decode(new Response(data,{headers:{'content-type':'text/event-stream'}}),5)).result.x,41);
 assert.deepEqual(unwrap({content:[{type:'text',text:'{"ok":true}'}]}),{ok:true});
 assert.throws(()=>unwrap({isError:true}));
 const methods=[];
 const remote=await connect(async(url,options)=>{
  assert.equal(url,'https://mcp-api.op.gg/mcp');
  if(options.method==='DELETE')return new Response();
  const {method,id}=JSON.parse(options.body);methods.push(method);
  if(method!=='initialize')assert.equal(options.headers['mcp-session-id'],'fake');
  if(method==='notifications/initialized')return new Response(null,{status:202});
  const result=method==='initialize'?{protocolVersion:'2025-06-18'}:method==='tools/list'?{tools:[{name:'tft_list_meta_decks'}]}:{structuredContent:{patch:'19.3'}};
  return Response.json({id,result},{headers:{'mcp-session-id':'fake'}});
 });
 assert.equal((await remote.call('tft_list_meta_decks')).patch,'19.3');
 assert.deepEqual(methods,['initialize','notifications/initialized','tools/list','tools/call']);
 await remote.close();
});

