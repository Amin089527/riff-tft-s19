import test from 'node:test';
import assert from 'node:assert/strict';
import {advance,displayState,measuredRows} from '../lib/refresh.mjs';
import {connect,decode,unwrap} from '../lib/opgg.mjs';
import {roster,recipes} from '../lib/catalog.mjs';
const t=Date.parse('2026-12-27T00:00Z');
const stats={games:500,top4Rate:'55.6%',winRate:'17.8%'};
const decks=Array.from({length:3},(_,i)=>({...stats,name:'deck'+i,units:roster.slice(i,i+6).map(c=>c.key),avgPlace:4.17}));
const rows=Object.keys(recipes).slice(0,6).map(itemName=>({itemName,...stats}));
test('single item observations retain their own version status and verify counts',async()=>{
  const x={characterId:roster[0].key,totalCount:3003,top4Count:1800,winCount:400,winRate:0.1332,top4Rate:0.5994,avgPlacement:3.9};
  assert.deepEqual(measuredRows([x]),[[roster[0].name,59.9401,13.32,3003]]);
  for(const change of [{itemNames:['a','b','c']},{patch:'19.3'},{top4Count:4},{totalCount:0},{characterId:'other'},{winRate:0.7}]){
    assert.deepEqual(measuredRows([{...x,...change}]),[]);
  }
  const cat=Object.values(recipes).slice(0,4).map((r,i)=>({name:r.en,apiName:'DA_Example'+i}));
  const remote=async()=>({itemIds:cat.map(k=>k.apiName),has:()=>true,async call(name){
    if(name==='tft_list_meta_decks')return {patch:'19.3',decks};
    if(name==='tft_list_item_combinations')return {set:19,data:cat};
    return [x];
  }});
  const s=await advance({},{time:t,connect:remote});
  const info=s.gear[roster[0].name];
  assert.equal(info.patch,null);assert.equal(info.observedDuring,'19.3');assert.equal(info.rows.length,4);
});
function mock(patch='19.3',gear=patch,group=false){
 return async()=>({
   has:k=>k==='tft_get_champion_item_build',
   async call(tool){if(tool==='tft_list_meta_decks')return {patch,decks};
     return {patch:gear,data:group?[{...stats,items:['Shock','Tank','Sword']}]:rows}},
 });
}
test('deck-only refreshes reuse verified S19 recipe ids without extra catalog calls',async()=>{
  const hero=roster[0],cat=[{name:'Jeweled Gauntlet',apiName:'DA_AliasFromCatalog'}]
  const listing=structuredClone(decks)
  listing[0].units[0]={key:hero.key,items:['DA_AliasFromCatalog']}
  let calls=0
  const remote=async()=>({itemIds:['DA_AliasFromCatalog'],has:()=>true,async call(name){
    if(name==='tft_list_meta_decks')return {patch:'19.3',decks:listing}
    if(name==='tft_list_item_combinations'){calls++;return {set:19,data:cat}}
    return []
  }})
  const s=await advance({},{time:t,connect:remote})
  assert.deepEqual(displayState(s).board.decks[0].loadouts,{[hero.name]:['寶石手套']})
  const fresh=await advance({...s,gearError:null},{time:t+7*3600000,connect:remote})
  assert.equal(fresh.error,null)
  assert.equal(calls,1)
  assert.deepEqual(displayState(fresh).board.decks[0].loadouts,{[hero.name]:['寶石手套']})
  assert.ok(!JSON.stringify(displayState(fresh)).includes('DA_AliasFromCatalog'))
})
test('a fresh item snapshot is retained while independent three-item results are added',async()=>{
  const cat=Object.values(recipes).slice(0,4).map((r,i)=>({name:r.en,apiName:'DA_Example'+i}));
  const hero=roster[0], single={patch:null,source:'opgg-item',observedDuring:'19.3',at:t,rows:Object.keys(recipes).slice(0,4).map(i=>[i,50,10,500])};
  const remote=async()=>({itemIds:cat.map(k=>k.apiName),heroIds:[hero.key],has:()=>true,async call(name){
    if(name==='tft_list_meta_decks')return {patch:'19.3',decks};
    if(name==='tft_list_item_combinations')return {set:19,data:cat};
    assert.equal(name,'tft_get_champion_item_build');
    return {data:[{characterId:hero.key,itemNames:cat.slice(0,3).map(r=>r.apiName),itemCount:150,winCount:15,top4Count:75}]};
  }});
  const s=await advance({board:{patch:'19.3',decks},gearChecked:t,gear:{[hero.name]:single}},{time:t+3600000,connect:remote});
  assert.equal(s.error,null);assert.equal(s.job,undefined);assert.deepEqual(s.gear[hero.name],single);
  assert.equal(displayState(s).builds[hero.name][0].games,150);
  assert.equal(displayState(s).builds[hero.name][0].win,10);
});
test('proceeds in batches, makes a new snapshot, avoids check before due',async()=>{
 let state=await advance({},{time:t,connect:mock()});
 assert.equal(state.error,null);
 assert.equal(state.board.patch,'19.3');
 assert.equal(state.board.decks.length,3);
 assert.equal(Object.keys(state.gear).length,10);
 assert.strictEqual(await advance(state,{time:t+5000}),state);
 for(let i=1;i<10;i++)state=await advance(state,{time:t+i*900000,connect:mock()});
 assert.equal(state.job,undefined);assert.equal(Object.keys(state.gear).length,94);
 assert.equal(state.gearError,null);assert.equal(displayState(state).progress,null);
});
test('failure, patch regression, season change, and missing patch preserve good board',async()=>{
 const a=await advance({},{time:t,connect:mock('19.4a')});
 for(const connect of [mock('19.3'),mock('20.1'),mock(null),async()=>{throw Error('rate')}]){
  const b=await advance(a,{time:t+86400000,connect});
  assert.ok(b.error);assert.deepEqual(b.board,a.board);assert.deepEqual(b.gear,a.gear);
 }
});
test('no mixed, unlabelled or multi-item stats get promoted',async()=>{
 for(const connect of [mock('19.4','19.3'),mock('19.4',null),mock('19.4','19.4',true)]){
   const a=await advance({},{time:t,connect});
   assert.equal(a.board.patch,'19.4');
   assert.equal(a.gearError,'unavailable');
   assert.equal(Object.keys(a.gear).length,0);
 }
});
test('reverse lookup can read one known component at a time',async()=>{
 const remote=async()=>({has:key=>key!=='tft_get_champion_item_build',async call(name,params){
  if(name==='tft_list_meta_decks')return {patch:'19.4',decks};
  if(name==='tft_list_item_combinations')return Object.values(recipes).map((r,i)=>({apiName:'TFT_Item_Example'+i,name:r.en}));
  assert.match(params.item_id,/^TFT_Item_Example\d+$/);
  return {patch:'19.4',champions:roster.slice(0,6).map(c=>({championId:c.key,...stats}))};
 }});
 let a={};
 for(let i=0;i<5;i++)a=await advance(a,{time:t+i*900000,connect:remote});
 assert.equal(a.gearError,'partial');assert.equal(Object.keys(a.gear).length,6);
 assert.equal(a.gear[roster[0].name].rows.length,36);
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

