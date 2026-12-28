import test from 'node:test'
import assert from 'node:assert/strict'
import {parseBoard, parseHero} from '../lib/master.mjs'

const patch = '19.2b', hero = 'DA_Mordekaiser19'
const params = {game_region:'global', game_mode:'RANKED_TFT', game_tier:'MASTER+', game_version:patch}
const byId = {
  DA_EdgeOfNight:'夜色緣界', DA_GuinsoosRageblade:'鬼索的狂暴之刃',
  DA_Bloodthirster:'嗜血者', DA_TitansResolve:'泰坦的決意',
  DA_Mosher19_Emblem:'@殺戮者', DA_Bodyguard19_Emblem:'@保鑣'
}
const [edge, rage, blood, titan, slayer, guard] = Object.keys(byId)
const button = (label, value) =>
  `<button role="combobox" aria-label="${label}">${value}</button>`
function flight(data) {
  const chunk = '1:' + JSON.stringify(data) + '\n'
  return `<script>self.__next_f.push(${JSON.stringify([1,chunk])})</script>`
}
function page(body, data) {
  // A rank in an unrelated control or script cannot establish the selected tier.
  return `<html><body><aside>大師+ MASTER+</aside>${body}${flight(data)}</body></html>`
}

function board(change = () => {}) {
  const data = {params:{...params}, sourcePathname:'/tft/meta-trends/comps',
    filters:{region:'global', tier:'MASTER+', window:72}, generation:{set:19, patch}}
  change(data)
  const decks = [
    ['殺五社 魔鬥凱薩','Olaf','Karthus','Viego','Kayle','Yorick'],
    ['殺五社 凱爾','Gnar','Olaf','Kayle','Yorick','Garen'],
    ['殺五社 維爾戈','Gnar','Karthus','Viego','Swain','Braum']
  ].map(([name, ...team])=>{
    const ids = [hero, ...team.map(unit=>'DA_'+unit+'19')]
    const links = ids.map(id=>
      `<a href="/zh-tw/tft/meta-trends/champion/${id}?region=global&amp;tier=MASTER%2B">${id}</a>`
    ).join('')
    return `<article><h2>${name}</h2>${links}<dl>
      <dt>平均排名</dt><dd>4.01</dd><dt>選擇率</dt><dd>0.57</dd>
      <dt>勝率</dt><dd>15.07%</dd><dt>前四率</dt><dd>60%</dd>
      <dt>場</dt><dd>22,591</dd></dl></article>`
  })
  return page('<h1>TFT棋組19強勢陣容與道具配置（19.2b版本）</h1>' +
    button('段位: 大師+','大師+') + decks.join(''), data)
}

function stat(itemNames, itemCount, top4Count, winCount) {
  return {characterId:hero, itemNames, itemCount, totalChampionCount:4000, totalCount:itemCount,
    winCount, top4Count, avgPlacement:4.01, winRate:winCount/itemCount, top4Rate:top4Count/itemCount}
}
function champion(change = () => {}) {
  const data = {params:{...params}, sourcePathname:'/tft/meta-trends/champion/'+hero,
    context:{region:'global', tier:'MASTER+', season:19, version:patch},
    recommendations:[stat([edge],1000,620,180), stat([rage],800,480,160), stat([blood],500,300,75),
      stat([slayer],200,130,45), stat([guard],100,51,11)],
    builds:[stat([edge,rage,blood],300,192,54), stat([slayer,edge,rage],120,75,30)]}
  change(data)
  return page(button('地區','全球') + button('遊戲模式','積分對戰') +
    button('更新版本',patch) + button('段位','大師+'), data)
}
const read = html => parseHero(html, hero, patch, byId)

test('a missing build table does not discard verified single-item and emblem results',()=>{
  const data=read(champion(d=>{d.builds=[]}))
  assert.equal(data.rows.length,3)
  assert.equal(data.badges.length,2)
  assert.deepEqual(data.triples,[])
  assert.deepEqual(data.builds,[])
})

test('Master+ comps use the report patch, roster keys and labeled stats', () => {
  const result = parseBoard(board())
  assert.equal(result.patch, patch)
  assert.equal(result.decks.length, 3)
  const deck = result.decks.find(d=>d.name==='殺五社 魔鬥凱薩')
  assert.deepEqual(deck.units, ['魔鬥凱薩','歐拉夫','卡爾瑟斯','維爾戈','凱爾','約瑞科'])
  assert.equal(deck.avg, 4.01)
  assert.equal(deck.win, 15.07)
  assert.equal(deck.top4, 60)
  assert.equal(deck.games, 22591)
})

test('invalid comps cannot satisfy minimum coverage for a ranked report', () => {
  for (const [from,to] of [
    ['tier=MASTER%2B','tier=ALL'], ['DA_Olaf19','DA_Unknown19'],
    ['15.07%','71%'], ['22,591','0'], ['4.01','8.01']
  ]) assert.throws(()=>parseBoard(board().replace(from,to)),/coverage/)
})

test('Master+ items keep single items, emblems and exact triples separate', () => {
  const {rows, badges, triples, builds} = read(champion())
  assert.deepEqual(rows, [['夜色緣界',62,18,1000],['鬼索的狂暴之刃',60,20,800],['嗜血者',60,15,500]])
  assert.deepEqual(badges, [['@殺戮者',65,22.5,200],['@保鑣',51,11,100]])
  assert.deepEqual(triples, [
    ['夜色緣界','鬼索的狂暴之刃','嗜血者',300,192,54],
    ['@殺戮者','夜色緣界','鬼索的狂暴之刃',120,75,30]
  ])
  assert.deepEqual(builds, [{items:['夜色緣界','鬼索的狂暴之刃','嗜血者'], games:300, top4:64, win:18}])
})

for (const [report, fixture, parse, field] of [
  ['comps', board, parseBoard, 'filters'], ['hero', champion, read, 'context']
]) {
  test(report+' report rejects missing, mixed and lower tiers despite Master+ elsewhere', () => {
    const control = button(report==='comps' ? '段位: 大師+' : '段位', '大師+')
    for (const [label, html] of [
      ['missing payload',fixture().replace(/<script>[\s\S]*?<\/script>/g,'')],
      ['missing params',fixture(d=>{delete d.params.game_tier})],
      ['wrong params',fixture(d=>{d.params.game_tier='ALL'})],
      ['wrong data scope',fixture(d=>{d[field].tier='DIAMOND+'})],
      ['wrong tier on all fields',fixture().replaceAll('MASTER+','PLATINUM+').replaceAll('MASTER%2B','PLATINUM%2B').replaceAll('大師+','白金以上')],
      ['missing selection',fixture().replace(control,'')],
      ['missing data tier',fixture(d=>{delete d[field].tier})],
      ['wrong visible selection',fixture().replace(control,button('段位','白金以上'))],
      ['wrong queue',fixture(d=>{d.params.game_mode='NORMAL_TFT'})]
    ]) assert.throws(()=>parse(html),label)
  })
}

test('ranked data must match the requested champion, season and patch', () => {
  assert.throws(()=>read(champion(d=>{d.sourcePathname='/tft/meta-trends/champion/DA_Jax19'})))
  assert.throws(()=>read(champion(d=>{d.recommendations[0].characterId='DA_Jax19'})))
  assert.throws(()=>read(champion(d=>{d.builds[0].characterId='DA_Jax19'})))
  assert.throws(()=>parseHero(champion(),'DA_Jax19',patch,byId))
  assert.throws(()=>parseHero(champion(),hero,'19.2',byId))
  assert.throws(()=>read(champion(d=>{d.context.version='19.1'})))
  assert.throws(()=>read(champion(d=>{d.context.season=18})))
  assert.throws(()=>parseBoard(board(d=>{d.generation.patch='19.2'})))
  assert.throws(()=>parseBoard(board(d=>{d.generation.set=18})))
})

test('a second report with conflicting scope cannot override the first', () => {
  assert.throws(()=>read(champion() + flight({params:{...params,game_tier:'ALL'}})),/rank/)
  assert.throws(()=>parseBoard(board() + flight({filters:{region:'global',tier:'GOLD+',window:72}})),/rank/)
})

test('bad observations cannot change single items or exact build counts', () => {
  const expected = read(champion())
  for (const invalid of [
    {totalCount:101}, {itemCount:0,totalCount:0}, {totalChampionCount:99}, {winCount:-1},
    {winCount:61}, {top4Count:101}, {top4Count:60.5}, {winRate:0.9}, {top4Rate:0.2}
  ]) {
    const html = champion(d=>{
      d.recommendations.push({...stat([titan],100,60,16), ...invalid})
      d.builds.push({...stat([titan,edge,rage],100,60,16), ...invalid})
    })
    assert.deepEqual(read(html), expected, JSON.stringify(invalid))
  }
  const unknown = champion(d=>{
    d.recommendations.push(stat(['DA_Unknown'],100,60,16))
    d.builds.push(stat([edge,rage,'DA_Unknown'],100,60,16))
  })
  assert.deepEqual(read(unknown), expected)
})

test('Master+ artifact and radiant identities stay distinct even in mixed builds with emblems',()=>{
  const wits='DA_Artifact_WitsEnd',gold='DA_GuinsoosRagebladeRadiant',talisman='DA_Item_Artifact_TalismanOfAscension';
  const result=read(champion(d=>{
    d.recommendations.push(stat([wits],102,53,12),stat([gold],130,71,13),stat([talisman],200,141,75));
    d.builds=[stat([wits,rage,gold],250,185,80),stat([slayer,talisman,gold],140,97,40)];
  }));
  assert.deepEqual(result.rows.find(r=>r[0]==='聖光鬼索的狂暴之刃').slice(2),[10,130]);
  assert.equal(result.rows.find(r=>r[0]==='鬼索的狂暴之刃')[3],800);
  assert.deepEqual(result.triples,[['智慧末刃','鬼索的狂暴之刃','聖光鬼索的狂暴之刃',250,185,80],['@殺戮者','昇華護符','聖光鬼索的狂暴之刃',140,97,40]]);
  assert.deepEqual(result.builds[0].items,result.triples[0].slice(0,3));
});
test('source build audit distinguishes single-only Radiant reports from rejected builds',()=>{
  const audit={builds:0,radiant:0},gold='DA_GuinsoosRagebladeRadiant';
  const sample=champion(d=>{
    d.recommendations.push(stat([gold],130,71,13));
    d.builds=[stat([edge,rage,blood],230,121,60)];
  });
  assert.ok(parseHero(sample,hero,patch,byId,audit).rows.some(r=>r[0]==='聖光鬼索的狂暴之刃'));
  assert.deepEqual(audit,{builds:1,radiant:0});
  const invalid=champion(d=>{d.builds=[stat([edge,gold,'DA_Unknown'],100,64,14)]});
  assert.deepEqual(parseHero(invalid,hero,patch,byId,audit).triples,[]);
  assert.deepEqual(audit,{builds:2,radiant:1});
});
test('random radiant gloves, unique duplicates and unrecognized artifacts cannot produce recommendations',()=>{
  const gloves='DA_ThiefsGlovesRadiant',collector='DA_Artifact_GoldCollector';
  const result=read(champion(d=>{
    d.recommendations.push(stat([gloves],102,53,12));
    d.builds=[stat([gloves,rage,edge],200,131,64),stat([collector,collector,edge],150,105,47),stat(['DA_Artifact_Unknown',rage,blood],130,89,42)];
  }));
  assert.ok(result.rows.some(r=>r[0]==='聖光竊賊手套'));
  assert.deepEqual(result.triples,[]);
  assert.deepEqual(result.builds,[]);
});
