import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {emblemMap,queryRows} from '../lib/paired.mjs'

const hero = 'DA_Elise19', a = 'DA_HandOfJustice', b = 'DA_SpearOfShojin', e = 'DA_Bodyguard19_Emblem'
const names = {[a]:'正義手套',[b]:'精進之矛',[e]:'@保鑣'}
const sample = {characterId:hero,itemNames:[a,e,b],itemCount:4962,top4Count:2993,winCount:449,
  totalChampionCount:67269,winRate:.0905,top4Rate:.6032}
const get = (...data) => queryRows({data},hero,names)
test('S19 special placeholder requires Prodigy metadata',()=>{
  const id='TFT_Emblem_CHANGEME'
  const good=emblemMap({set:19,data:[{apiName:id,name:'Prodigy Emblem'}]})
  assert.deepEqual(good,{[id]:'@不世之才'})
  assert.deepEqual(emblemMap({set:19,data:[{apiName:id,name:'Other Emblem'}]}),{})
  assert.equal(queryRows({data:[{...sample,itemNames:[a,id,b]}]},hero,{...names,...good})[0][1],'@不世之才')
})

test('all 22 S19 emblems use the public trait names',()=>{
  const roster = readFileSync(new URL('../public/roster.js',import.meta.url),'utf8')
  const list = runInNewContext(roster+'; TRAITS.filter(t=>t.emblem)')
  const data = list.map(t=>({apiName:'DA_'+t.id+'19_Emblem'}))
  const map = emblemMap({set:19,data})
  assert.equal(Object.keys(map).length,22)
  list.forEach((t,i) => assert.equal(map[data[i].apiName],'@'+t.name))
})
test('emblem identity is unambiguous and excludes ordinary items and other seasons',()=>{
  const data = [{apiName:e,name:'Bodyguard Emblem',associatedTraits:['DA_Bodyguard19']},
    {apiName:'DA_Alt_Emblem',associatedTraits:['DA_Arcanist19']},
    {apiName:'DA_Missing19_Emblem'},{apiName:'DA_Jazz19_Emblem',associatedTraits:['DA_Prodigy19']},
    {apiName:'DA_IonicSpark'},{apiName:'DA_Bodyguard18_Emblem',name:'Bodyguard Emblem'}]
  assert.deepEqual(emblemMap({set:19,data}),{[e]:'@保鑣',DA_Alt_Emblem:'@奧術大師'})
  assert.deepEqual(emblemMap({set:20,data}),{})
  assert.deepEqual(emblemMap(null),{})
})
test('whole-build counts survive deduplication with repeated items and one-game rows',()=>{
  const low={characterId:hero,itemNames:[e,b,a],itemCount:1,top4Count:1,winCount:0}
  assert.deepEqual(get(low,sample,{...low,itemNames:[b,b,e]},{...low,itemNames:[a,b,a]}),[
    ['正義手套','@保鑣','精進之矛',4962,2993,449],['精進之矛','精進之矛','@保鑣',1,1,0],
    ['正義手套','精進之矛','正義手套',1,1,0]])
  assert.deepEqual(sample.itemNames,[a,e,b])
})
test('no estimates from unverified counts, missing items, duplicate emblems or foreign heroes',()=>{
  const changes=[{itemNames:[a,e,e]},{itemNames:[a,e]},{itemNames:[a,e,'DA_Unknown']},
    {characterId:'DA_Neeko19'},{itemCount:0},{top4Count:1},{winCount:null},{winRate:.9},
    {winCount:0.7},{top4Rate:2},{itemCount:67270},{totalChampionCount:1},{winCount:-1}]
  assert.deepEqual(get(...changes.map(x=>({...sample,...x})),null),[])
  assert.deepEqual(queryRows({isError:true,data:[sample]},hero,names),[])
  assert.deepEqual(queryRows(null,hero,names),[])
})
