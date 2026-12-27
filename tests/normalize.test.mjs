import test from 'node:test'
import assert from 'node:assert/strict'
import {normalizeItems,normalizeChampions,normalizeDecks,normalizeBuilds} from '../lib/normalize.mjs'

const roster=[
  {name:'賈克斯',en:'Jax',key:'DA_Jax19'},
  {name:'阿璃',en:'Ahri',key:'DA_19_Ahri'},
  {name:'凱莎',en:"Kai'Sa",key:'DA_Kaisa19'},
  {name:'阿卡莉K/DA',en:'Akali (K/DA)',key:'DA_AkaliKDA19'},
  {name:'阿卡莉True Damage',en:'Akali (True Damage)',key:'DA_Akali_TrueDamage19'}
]
const recipes={'精進之矛':{en:'Spear of Shojin'},'寶石手套':{en:'Jeweled Gauntlet'}}
const pair={top_4_rate:'57.3%',win_rate:'19.0%',games:'429,149'}
test('OP.GG localized decks with nested stat labels and core units',()=>{
  const units=roster.slice(0,3).map((c,i)=>({key:c.key,isCore:i===1,items:i===1?['item']:[]}))
  const label={avgPlacement:'4.22',top4Rate:'53.1%',winRate:'14.3%',compsCount:'2,345'}
  const out=normalizeDecks({data:[{name:{en_US:'Example'},stat:{label},units}],metadata:{patch:'19.2b'}},roster)
  assert.deepEqual(out,{patch:'19.2b',decks:[{name:'Example',units:['賈克斯','阿璃','凱莎'],avg:4.22,top4:53.1,win:14.3,games:2345,carry:'阿璃'}]})
})
test('summary statistics never replace or suppress individual item measurements',()=>{
  const items=[{item:'Shojin',top4:0.55,win:0.17,games:257},{item:'JG'}]
  for(const group of [{summary:pair,items},{data:{...pair,items}}]){
    assert.deepEqual(normalizeItems({patch:'19.3',...group},recipes),{patch:'19.3',rows:[['精進之矛',55,17,257]]})
  }
  assert.deepEqual(normalizeItems({...pair,items:[{name:'Shojin'},{name:'JG'}]},recipes).rows,[])
})
test('deck suggestions are complete and bound to their own unit, not to the aggregate rates',()=>{
  const units=roster.slice(0,3).map(c=>({key:c.key,items:[]}))
  units[0].items=['DA_GuinsoosRageblade','DA_Quicksilver','DA_Quicksilver']
  units[1].items=['DA_Example','TFT_Item_SpearOfShojin']
  const raw={patch:'19.2b',decks:[{...pair,units,averagePlacement:4.16}]}
  const parse=()=>normalizeDecks(raw,roster,{DA_Example:'打手連枷',DA_Bad:'@保鑣',DA_Slayer_Emblem:'寶石手套'}).decks[0]
  const valid=parse()
  assert.deepEqual(valid.loadouts,{'賈克斯':['鬼索的狂暴之刃','水銀兜帽','水銀兜帽'],'阿璃':['打手連枷','精進之矛']})
  assert.equal(valid.games,429149)
  for(const list of [[],['DA_Bad'],['DA_Slayer_Emblem'],['DA_Bloodthirster','unknown'],['DA_ThievesGloves','DA_Quicksilver'],Array(4).fill('DA_Quicksilver'),[{name:'DA_Quicksilver'}],['<script>'],['DA_Radiant_Shield']]){
    units[2].items=list
    assert.deepEqual(parse(),valid)
  }
  units[2].items=['DA_ThievesGloves']
  assert.deepEqual(parse().loadouts['凱莎'],['竊賊手套'])
})
test('nested MCP text with table and percent strings',()=>{
  const table={meta:{patch_version:'19.2b'},headers:['Item ID','Top 4 Rate','Win Rate','Games'],rows:[['TFT_Item_SpearOfShojin','57.3%','19.0%','429,149']]}
  const raw={result:{content:[{type:'text',text:JSON.stringify({data:table})}]}}
  assert.deepEqual(normalizeItems(raw,recipes),{patch:'19.2b',rows:[['精進之矛',57.3,19,429149]]})
})
test('mixed schemas match known aliases, nested rates, and avoid duplicate rows',()=>{
  const raw={structuredContent:{patch:'19.3',rows:[
    {name:'Shojin',value:{top4:0.52,win:0.1,games:123}},
    {item_name:'精進之矛',...pair},
    {item:{name:'Jeweled Gauntlet'},stats:{topFourRate:0.51,winRate:0.1212,gameCount:999}}
  ]}}
  assert.deepEqual(normalizeItems(raw,recipes),{patch:'19.3',rows:[['精進之矛',57.3,19,429149],['寶石手套',51,12.12,999]]})
})
test('reject multi-item builds, unknowns and incomplete or implausible stats',()=>{
  const bad=[
    {items:['Shojin','Shojin'],...pair},
    {item_id:'Shojin',item_ids:['Shojin','JG'],...pair},
    {item_name:'Shojin',item_2:'JG',...pair},
    {name:'Shojin',build:'Shojin + JG',...pair},
    {item:'Shojin',itemCount:3,...pair},
    {item:'Unknown',...pair},
    {item:'Shojin',...pair,games:null},
    {item:'Shojin',...pair,top_4_rate:'-1'},
    {item:'Shojin',...pair,win_rate:'90%'},
    {item:'Shojin',...pair,games:0},
    {item:'Shojin',...pair,games:3.4},
    {item:'Shojin',...pair,win_rate:'—'}
  ]
  assert.deepEqual(normalizeItems(bad,recipes),{patch:null,rows:[]})
  assert.deepEqual(normalizeItems({items:['精進之矛'],...pair},recipes).rows,[['精進之矛',57.3,19,429149]])
})
test('hero names and aliases match only unambiguous forms',()=>{
  const raw=[{champion_id:'TFT19_Ahri',...pair},{unitName:'KaiSa',...pair},{name:'Akali',...pair},{name:'Akali (K/DA)',...pair}]
  assert.deepEqual(normalizeChampions(raw,roster).rows.map(r=>r[0]),['阿璃','凱莎','阿卡莉K/DA'])
})
test('missing metrics stay null and partial comps are not silently truncated',()=>{
  const comp={deck_name:'Pop Jax',units:[{champion_id:'DA_Jax19'},'DA_19_Ahri','凱莎'],average_placement:'4.08',top4:'57.2%',win:'18.8%'}
  const r=normalizeDecks({version:'19.2B',data:{decks:[comp,{...comp,units:[...comp.units,'unknown']},{...comp,avg:1,average_placement:9}]}},roster)
  assert.deepEqual(r,{patch:'19.2b',decks:[{name:'Pop Jax',units:['賈克斯','阿璃','凱莎'],carry:null,avg:4.08,win:18.8,top4:57.2,games:null}]})
  const alt=normalizeDecks({headers:['Name','Champions','Carry','Avg. place','Top 4 rate','Win rate','Games'],rows:[['<script>','Jax,Ahri,Kaisa','TFT19_Jax',4.1,55,11,100]]},roster)
  assert.equal(alt.decks[0].carry,'賈克斯')
  assert.equal(alt.decks[0].name.includes('<'),false)
})
test('mixed versions do not create a patch and invalid responses fail closed',()=>{
  assert.equal(normalizeItems([{patch:'19.2a'},{patch:'19.2b'}],recipes).patch,null)
  for(const raw of [undefined,'<html>',null,{isError:true,data:[{name:'Shojin',...pair}]}]) assert.deepEqual(normalizeItems(raw,recipes),{patch:null,rows:[]})
})

const hero='DA_Elise19'
const gear={DA_HandOfJustice:'正義手套',DA_JeweledGauntlet:'寶石手套',DA_StrikersFlail:'打手連枷'}
const [a,b,c]=Object.keys(gear)
const build=(itemNames,itemCount,top4Count,winCount=0)=>({characterId:hero,itemNames,itemCount,top4Count,winCount})
test('build percentages use complete-set counts, never champion total or individual equipment',()=>{
  const raw={data:[{...build([a,b,c],4962,2993,449),totalChampionCount:67269,winRate:.0905,top4Rate:.6032,avgPlacement:4.05}]}
  const [r]=normalizeBuilds(raw,hero,gear)
  assert.deepEqual(r.items,Object.values(gear))
  assert.equal(r.games,4962)
  assert.equal(r.win.toFixed(2),'9.05')
  assert.equal(r.top4.toFixed(2),'60.32')
  assert.deepEqual(normalizeItems(raw,recipes).rows,[])
})
test('pick common and strongest eligible build without summing permutations or losing duplicates',()=>{
  const raw={data:[
    build([a,c,b],700,650),build([a,b,c],2001,1000),build([b,b,c],201,145),
    build([a,b,b],200,198),build([a,a,b],1000,600),build([c,c,c],300,100)
  ]}
  const picks=normalizeBuilds(raw,hero,gear)
  assert.deepEqual(picks.map(r=>r.games),[2001,201])
  assert.deepEqual(picks[1].items,['寶石手套','寶石手套','打手連枷'])
  assert.deepEqual(raw.data[0].itemNames,[a,c,b])
})
test('alternative needs at least 100 games and a strictly higher top-four rate',()=>{
  const raw={data:[build([b,b,c],99,99),build([a,b,c],500,250),build([b,b,b],100,50)]}
  assert.equal(normalizeBuilds(raw,hero,gear).length,1)
  raw.data.push(build([a,a,a],100,51))
  assert.equal(normalizeBuilds(raw,hero,gear)[1].top4,51)
})
test('wrong hero, invalid sample, contradictory rates and unapproved items are skipped',()=>{
  const row=build([a,b,c],100,50,20)
  const data=[null,{...row,characterId:'DA_Jax19'},build([a,b],100,40),
    build([a,b,'DA_Missing'],500,220),build([a,b,c],100,101),
    build([a,b,c],100,30,31),build([a,b,c],0,0),build([a,b,c],100,40.5),
    {...row,totalChampionCount:99},{...row,winRate:.01},{...row,winCount:null}]
  assert.deepEqual(normalizeBuilds({data},hero,gear),[])
  assert.deepEqual(normalizeBuilds({data:[row],isError:true},hero,gear),[])
  assert.deepEqual(normalizeBuilds(null,hero,gear),[])
})

