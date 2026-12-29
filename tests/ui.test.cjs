
const fs=require('fs'), vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const dist=path.resolve(__dirname,'../public');
const readJS=file=>fs.readFileSync(path.join(dist,file+'.js'),'utf8');
const html=fs.readFileSync(path.join(dist,'index.html'),'utf8');
const nodes=new Map();
function mock(id) {
  if(!nodes.has(id))nodes.set(id,{id,innerHTML:'',value:'',open:false,addEventListener(){},classList:{add(){},remove(){}},close(){this.open=false},showModal(){this.open=true},focus(){},select(){},scrollIntoView(){}});
  return nodes.get(id)
}
function verify(s){
  assert.ok(s.length>0);
  assert.ok(!s.includes('undefined')&&!s.includes('NaN'),s.match(/.{0,50}(undefined|NaN).{0,50}/)?.[0]);
  for(let [,src] of s.matchAll(/(?:src|href)="([^"#]+)"/g))if(!src.startsWith('http'))assert.ok(fs.existsSync(path.join(dist,src)),src)
}
verify(html);
function runTests(){

  assert.equal(Object.keys(RECIPES).length,36);
  assert.equal(Object.keys(ITEM_ART).length,44);
  assert.equal(Object.keys(GEAR).length,94);
  const specialNames=Object.keys(SPECIAL_ITEMS);
  assert.equal(specialNames.length,68);
  assert.equal(specialNames.filter(n=>itemKind(n)==='artifact').length,32);
  assert.equal(specialNames.filter(n=>itemKind(n)==='radiant').length,36);
  assert.equal(new Set(specialNames.map(n=>SPECIAL_ITEMS[n].id)).size,specialNames.length);
  for(const name of specialNames){
    const item=SPECIAL_ITEMS[name],card=recipe(name,GEAR['凱莎']);
    verify(card);
    assert.ok(pairKnown(name)&&!Object.hasOwn(RECIPES,name),name);
    assert.deepEqual(item.parts,[]);
    assert.ok(card.includes(item.id+'.png')&&card.includes(esc(item.effect)),name);
    assert.match(card,/無法用散件直接合成/);
    assert.doesNotMatch(card,/class="pair"/);
    if(item.kind==='radiant')assert.ok(Object.hasOwn(RECIPES,item.base),name);
  }
  // Bundled guides must stay usable without surfacing historical rank data.
  assert.ok(!networkState?.board);
  for(const comp of COMPS){
    for(const key of ['tier','avg','win','top4','games','source'])assert.equal(comp[key],undefined,comp.name+' '+key);
    assert.doesNotMatch(detail(comp),/(?:吃雞率|前四率|平均名次)(?:<[^>]+>|\s)*\d/);
  }
  for(const {name} of CHAMPS){
    const g=GEAR[name];
    assert.deepEqual(g.stats,[]);
    assert.deepEqual(g.builds,[]);
    assert.equal(g.source,undefined);
    assert.match(gearVersion(name),/尚無/);
    champion(name);
    assert.doesNotMatch(modal.innerHTML,/class="(?:itemStats|gearBuilds)"|(?:吃雞率|前四率)\s*\d/);
    actions.gearTab('rates');
    const panel=$('#gearPanel').innerHTML;
    verify(panel);
    assert.match(panel,/大師以上/);
    assert.doesNotMatch(panel,/class="rateTable"/);
    actions.gearExpand(g.kit[0]);
    assert.ok($('#gearPanel').innerHTML.includes(RECIPES[g.kit[0]].effect));
  }

  // Independent synthetic measurements exercise all recipes, filters and sort modes.
  const scope={rank:'MASTER_PLUS',source:'OP.GG',region:'global'};
  const snapshot={...scope,patch:'19.3b',at:123456};
  const board={...snapshot,decks:COMPS.slice(0,3).map((c,i)=>({...c,name:'<img>危險內容測試',games:178+i,avg:4+i/10,win:17-i,top4:54-i}))};
  const envelope={...scope,board,pairTime:snapshot.at};
  const syntheticGear=Object.fromEntries(CHAMPS.map(({name},j)=>[name,{
    ...snapshot,rows:Object.keys(RECIPES).map((item,i)=>[item,45+(i+j)%25,8+(2*i+j)%15,1000+j*100+i])
  }]));
  networkState=syncedData({...envelope,gear:syntheticGear});
  assert.equal(Object.keys(networkState.gear).length,CHAMPS.length);
  for(const [name,record] of Object.entries(networkState.gear))GEAR[name].stats=record.rows;
  let checked=0, compared=0;
  for(const c of CHAMPS) {
    champion(c.name);
    const g=GEAR[c.name];
    assert.equal(g.kit.length,5);
    assert.equal(new Set(g.kit).size,5);
    assert.ok(g.tip.length>14&&modal.innerHTML.includes(g.tip));
    for(const item of g.kit){
      actions.gearItem(item); const html=$('#gearPanel').innerHTML;
      verify(html);assert.ok(html.includes(RECIPES[item].effect)&&html.includes(per(gearData(g,item)[1])));
      assert.ok(RECIPES[item].parts.every(part=>html.includes(part)));
      checked++;
    }
    actions.gearTab('skills');assert.ok($('#gearPanel').innerHTML.includes(c.skill));verify($('#gearPanel').innerHTML);
    actions.gearTab('rates');verify($('#gearPanel').innerHTML);
    for(const [item,top,win,count] of g.stats){
      assert.ok(count>0&&win>=0&&win<=top&&top<=100&&RECIPES[item]);
      assert.ok($('#gearPanel').innerHTML.includes(fmtGames(count)));
      compared++;
    }
    for (let sort=1;sort<=3;sort++) {
      actions.gearSort(String(sort));
      let first=[...g.stats].sort((a,b)=>b[sort]-a[sort]||b[3]-a[3])[0];
      assert.ok($('#gearPanel').innerHTML.includes('<b>'+gearLabel(first[0])+'</b>'));
    }
    for (const part of PARTS) {
      actions.gearPart(part);
      const filtered=g.stats.filter(([item])=>RECIPES[item].parts.includes(part));
      assert.equal(($('#gearPanel').innerHTML.match(/data-do="gearExpand"/g)||[]).length,filtered.length);
      if(filtered.length){
        actions.gearExpand(filtered[0][0]);assert.ok($('#gearPanel').innerHTML.includes(RECIPES[filtered[0][0]].effect));
      }
    }
    actions.gearTab('kit');verify($('#gearPanel').innerHTML);
  }
  for (const comp of COMPS) for (const [n,list] of [[comp.carry,comp.items],[comp.tank,comp.tankItems]]) for(const item of list){
    actions.worn(n+'|'+item);assert.ok(modal.innerHTML.includes(RECIPES[item].effect));assert.equal(gearView.item,item);
  }
  assert.equal(checked,CHAMPS.length*5);
  assert.equal(compared,CHAMPS.length*Object.keys(RECIPES).length);
  champion('賈克斯');
  GEAR['賈克斯'].stats=[['嗜血者',100,100,1],['夜色緣界',60,20,100]];
  actions.gearTab('rates');
  assert.match($('#gearPanel').innerHTML,/每件至少 100 場/);
  assert.doesNotMatch($('#gearPanel').innerHTML,/100\.0%/);
  actions.gearSamples();
  assert.match($('#gearPanel').innerHTML,/這件只有 1 場/);
  actions.gearSamples();
  GEAR['賈克斯'].stats=[['嗜血者',100,100,1]];
  actions.gearTab('rates');
  assert.match($('#gearPanel').innerHTML,/都少於 100 場/);
  for(const g of Object.values(GEAR))g.stats=[];
  networkState=null;
  console.log('Validated',checked,'guide slots,',compared,'item stats, 752 component filters, 78 comp items');

  assert.equal(CHAMPS.length,94);
  assert.equal(TRAITS.length,47);
  assert.equal(COMPS.length,13);
  verify($('#results').innerHTML);
  for (const c of COMPS) {verify(detail(c));assert.equal(c.units.length,new Set(c.units).size);actions.open(c.id);verify($('#results').innerHTML)}
  for(const c of CHAMPS) {champion(c.name);verify(modal.innerHTML);assert.ok(c.skill&&c.spell); for(const t of c.traits)assert.ok(what[t], t)}
  for(const t of TRAITS){traitDetail(t.name);verify(modal.innerHTML)}
  for(const v of ['champions','traits','pivot','comps','ladder']){location.hash='#'+v;renderPage();verify(main.innerHTML)}
  verify($('#output').innerHTML);
  assert.ok(boards[0].active.length>=9);
  console.log('Default',boards[0].units,boards[0].active,boards[0].holders);
  for(let i=0;i<boards.length;i++){actions.choose(i);verify($('#output').innerHTML)}
  actions.example();
  assert.ok(boards[0].active.length>=9);
  actions.pivotBoard();location.hash='#pivot';renderPage();
  assert.ok($('#matches').innerHTML.includes('換下')); verify($('#matches').innerHTML);
  actions.useExample();verify($('#matches').innerHTML);
  for(const mode of ['include','exclude','emblems','picked','pEmblems','collab']){picker(mode);verify($('#pickerGrid').innerHTML)}
  globalSearch();drawHits('保鑣');verify($('#hits').innerHTML);
  for(const c of COMPS){location.hash='#ladder';actions.toLadder(c.id);if(!boards.length)console.log(c.name,errors(),$('#output').innerHTML.slice(0,140));else verify($('#output').innerHTML)}
  opt={...defaults(),noUnlock:true};updateLadder();assert.ok(boards.length);assert.ok(boards.every(b=>b.units.every(n=>!who[n].unlock)));console.log('No unlock',boards[0].units,boards[0].active);

 const gear={...snapshot,rows:syntheticGear['賈克斯'].rows.slice(0,4)};
 const build={...snapshot,observedDuring:board.patch,items:['嗜血者','泰坦的決意','水銀兜帽'],games:130,win:20,top4:50};
 const s={...envelope,gear:{'賈克斯':gear},builds:{'賈克斯':[build]}};
 assert.equal(syncedData({...s,board:{...board,patch:'20.1'}}),null);
 assert.equal(syncedData({...s,board:{...board,decks:[]}}),null);
 const excludedRanks=[undefined,'UNRANKED','PLATINUM+','ALL'];
 for(const rank of excludedRanks){
   assert.equal(syncedData({...s,rank}),null);
   assert.equal(syncedData({...s,board:{...board,rank}}),null);
 }
 for(const change of [...excludedRanks.map(rank=>({rank})),{patch:'19.2b',observedDuring:'19.2b'}]){
   const mixed=syncedData({...s,gear:{...s.gear,'妮可':{...gear,...change}},builds:{...s.builds,'妮可':[{...build,...change}]}});
   assert.deepEqual(Object.keys(mixed.gear),['賈克斯']);
   assert.deepEqual(Object.keys(mixed.builds),['賈克斯']);
 }
 networkState=syncedData(s);
 assert.ok(networkState.board);
 assert.equal(networkState.builds['賈克斯'][0].games,130);
 assert.ok(gearVersion('賈克斯').includes('19.3b'));
 assert.match(gearVersion('妮可'),/尚無/);
 location.hash='#comps';renderPage();displaySync();
 assert.ok($('#guideList').hidden&&!$('#liveRankings').hidden);
 assert.ok($('#liveRankings').innerHTML.includes('&lt;img&gt;'));
 assert.ok(!$('#liveRankings').innerHTML.includes('<img>危險'));
 actions.syncSort('win');verify($('#liveRankings').innerHTML);
 actions.syncPivot('0');assert.deepEqual(picked,COMPS[0].units);
 actions.syncCalc('0');assert.deepEqual(opt.include,COMPS[0].units);
 actions.syncMode('manual');assert.equal($('#guideList').hidden,false);
 console.log('Checked update badge, fallback, sort, deck safety, calculator and pivot.');

  const e='@保鑣',a='嗜血者',b='泰坦的決意',other='@奧術大師';
  const pairScope={...scope,schema:4,at:envelope.pairTime,observedDuring:board.patch};
  const pairs={...pairScope,heroes:{
    '菲艾':[[e,a,b,500,300,125],[b,e,a,3,3,3],[e,a,other,700,500,350],[e,b,b,600,500,105],[a,b,'未辨識',20,4,1]],
    '妮可':[[a,b,e,350,195,115],[b,a,b,250,123,23],[a,b,e,200,100,250]],
    '莉莉亞':[[a,b,e,222,111,95]],'無此角色':[[a,b,e,250,111,20]]
  },holders:{[e]:[['菲艾',80,32,1234],['莉莉亞',52,12,100]]}};
  for(const change of [...excludedRanks.map(rank=>({rank})),{schema:2},{schema:3},{observedDuring:'19.2b'},{at:pairs.at-1}]){
    assert.deepEqual(pairRows({...pairs,...change},[e]),[]);
  }
  assert.equal(pairRows(pairs,[e]).length,4);
  assert.equal(pairRows(pairs,[e,a]).length,3);
  assert.equal(pairRows(pairs,[a,e],'菲艾',true).length,3);
  assert.deepEqual(pairRemaining([b,a,b],[b,b]),[a]);
  assert.equal(pairRemaining([a,b,e],[b,b]),null);
  pairData=pairs;pairState.readAt=Date.now();location.hash='#gear';renderPage();
  verify(main.innerHTML);verify($('#pairResults').innerHTML);
  assert.equal(pairState.results[0].name,'妮可');
  assert.equal(pairState.results.length,3);
  actions.pairSort('top4');assert.equal(pairState.results[0].games,600);
  actions.pairMode('holders');assert.equal(pairState.results.length,1);
  assert.equal(pairState.results[0].games,1234);
  actions.pairMode('sets');actions.pairOpen('1');verify($('#pairPickList').innerHTML);
  actions.pairKind('badge');assert.ok($('#pairPickList').innerHTML.includes('保鑣徽章'));
  actions.pairInfo(a);verify(modal.innerHTML);
  location.hash='#'+pairAddress([e,a]);renderPage();
  assert.equal(pairState.results.length,2);
  assert.ok(pairState.results.every(r=>r.rest.length===1&&r.rest[0]===b));
  actions.pairPivot(pairState.results.findIndex(r=>r.name==='菲艾'));assert.deepEqual([...pEmblems],['保鑣']);assert.deepEqual([...picked],['菲艾']);
  actions.pairFocus('$3');assert.equal(pairState.results.length,1);assert.equal(pairState.results[0].name,'妮可');
  assert.equal(pairRows({...pairScope,heroes:{'菲艾':[[a,b,'竊賊手套',100,80,20]]}},[a]).length,0);
  location.hash='#'+pairAddress(['竊賊手套']);renderPage();
  assert.equal(pairState.mode,'holders');assert.ok(main.innerHTML.includes('隨機給予'));
  console.log('Checked gear combinations, double items, exact conditional samples, sorting, emblem and hero restrictions.');

  // Synthetic records deliberately separate win rate, top-four rate and raw small-sample leaders.
  const hero='魔鬥凱薩',slayer='@殺戮者',blade='鬼索的狂暴之刃',gem='寶石手套';
  pairData={...pairScope,heroes:{
    [hero]:[[a,slayer,b,100,60,25],[blade,a,slayer,500,400,100],[slayer,gem,b,10,9,7],[a,b,gem,400,320,200]],
    '妮可':[[a,b,slayer,900,800,720]]
  }};
  pairState.readAt=Date.now();
  const visitSelection=(items,selectedHero=hero)=>{
    // The location mock, unlike a browser, doesn't prepend '#' or fire hashchange.
    if(!location.hash.startsWith('#'))location.hash='#'+location.hash;
    assert.equal(location.hash,'#'+pairAddress(items,selectedHero));
    renderPage();
    assert.equal(pairState.hero,selectedHero);
    assert.deepEqual([...pairState.owned],items);
    assert.ok(pairState.results.every(r=>r.name===selectedHero));
    verify(main.innerHTML);verify($('#pairResults').innerHTML);
  };
  assert.equal(pairAddress([slayer],hero),'gear?h=DA_Mordekaiser19&i='+encodeURIComponent(slayer));
  assert.equal(pairAddress([slayer],''),'gear?i='+encodeURIComponent(slayer));
  assert.ok(findChamp(who[hero],'魔豆凱薩'));
  champion(hero);
  assert.ok(modal.innerHTML.includes('data-do="heroEmblem"')&&modal.innerHTML.includes('data-do="heroItem"'));
  actions.heroEmblem(hero);pairState.q='殺戮轉';pairChooser();
  assert.ok($('#pairPickList').innerHTML.includes('殺戮者徽章'));
  actions.pairPick(slayer);visitSelection([slayer]);
  assert.equal(pairState.min,100);assert.equal(pairState.results.length,2);
  assert.equal(pairState.results[0].win,25);assert.deepEqual([...pairState.results[0].rest],[a,b]);
  assert.ok($('#pairResults').innerHTML.includes('小樣本'));
  actions.pairAny();assert.equal(pairState.results[0].games,10);
  assert.equal(pairState.results[0].win,70);
  actions.pairLock(a);visitSelection([slayer,a]);
  assert.equal(pairState.results.length,2);
  assert.deepEqual(pairState.results.map(r=>r.rest.join('')),[b,blade]);
  actions.pairRemove('1');visitSelection([slayer]);
  actions.pairQuick(a);visitSelection([a]);
  assert.equal(pairState.results[0].win,50);
  location.hash='#'+pairAddress([slayer],'伊莉絲');visitSelection([slayer],'伊莉絲');
  assert.equal(pairState.results.length,0);
  console.log('Checked champion-first entry, aliases, shared links, exact remaining slots and empty results.');

  // These figures are synthetic whole-deck statistics, independent of the item samples above.
  const dance=COMPS.find(c=>c.id==='morde-dance');
  const variant=(name,win,top4,games,replace,withUnit)=>({
    name,win,top4,games,avg:4,carry:replace===hero?withUnit:hero,
    units:dance.units.map(n=>n===replace?withUnit:n)
  });
  const unrelated=variant('沒有指定英雄',65,80,2100,hero,'吶兒');
  const decks=[
    unrelated,
    variant('零位殺戮者',51,78,3000,'維爾戈','吶兒'),
    variant('殺戮者未升階',42,71,2000,'歐拉夫','卡蜜兒'),
    variant('小樣本',35,62,99,'蓋倫','斯溫'),
    variant('前四較高',19,75,2500,'蓋倫','吶兒'),
    variant('同吃雞率',20,57,1000,'蓋倫','安妮'),
    variant('同吃雞與前四率',20,61,100,'蓋倫','凱爾'),
    variant('有升階的首選',20,61,500)
  ];
  const liveBoard={...snapshot,decks};
  for(const rank of excludedRanks){
    const fallback=planCandidates(hero,[slayer],{...liveBoard,rank});
    assert.equal(fallback.source,'guide');
    assert.ok(fallback.rows.length>0);
    for(const {deck} of fallback.rows)assert.ok(deck.win==null&&deck.top4==null&&deck.games==null);
  }
  const plan=planCandidates(hero,[slayer],liveBoard,[]);
  assert.equal(plan.source,'live');
  const firstPlan=plan.rows[0],change=firstPlan.changes[0];
  assert.equal(firstPlan.deck.name,'有升階的首選');
  assert.equal(firstPlan.deck.win,20);
  assert.deepEqual([change.name,change.before,change.after,change.up,change.active],['殺戮者',1,2,true,true]);
  assert.equal(planCandidates(hero,[blade,slayer],liveBoard,[]).rows[0].deck.name,firstPlan.deck.name);
  assert.equal(planCandidates(hero,[blade],liveBoard,[]).rows[0].deck.name,'零位殺戮者');
  assert.equal(planCandidates(hero,['@殺五社'],liveBoard,[]).source,'invalid');
  const missing=planCandidates(hero,[slayer],{...liveBoard,decks:[unrelated]},[]);
  assert.notEqual(missing.source,'live');
  if(missing.source==='adapted')for(const row of missing.rows){
    assert.ok(row.deck.units.includes(hero));
    assert.ok(row.deck.win==null&&row.deck.top4==null&&row.deck.games==null);
  }
  const stages=planStages(dance,hero,[slayer]);
  assert.equal(stages.early.holder,'吶兒');
  assert.ok(stages.mid.units.includes('維爾戈'));
  assert.equal(stages.late.holder,hero);
  const route=[stages.early,stages.mid,stages.late];
  for(const stage of route){
    assert.equal(stage.units.length,new Set(stage.units).size);
    assert.ok(stage.units.includes(stage.holder)&&!who[stage.holder].traits.includes('殺戮者'));
  }
  const advice=route.map(step=>step.text).join(' ');
  assert.match(advice,/約瑞科/);
  assert.match(advice,/9\s*星/);
  assert.equal(stages.bridge.units.length,8);
  assert.ok(stages.bridge.units.includes('約瑞科')&&stages.bridge.units.includes('蓋倫'));
  networkState={...envelope,board:liveBoard};
  location.hash='#'+pairAddress([slayer],hero);renderPage();
  const initialHTML=$('#pairResults').innerHTML;
  verify(initialHTML);
  assert.ok(initialHTML.indexOf('class="pairBest"')<initialHTML.indexOf('id="planCard"'));
  assert.ok(initialHTML.indexOf('id="planCard"')<initialHTML.indexOf('class="pairList"'));
  assert.match(initialHTML,/殺戮者 1 → 2/);
  assert.match(initialHTML,/未限定魔鬥凱薩持有殺戮者徽章/);
  assert.match(initialHTML,/陣容吃雞率<b>20.0%/);
  assert.match(initialHTML,/吃雞率 25.0%/);
  actions.planPick('1');verify($('#planCard').innerHTML);
  assert.match($('#planCard').innerHTML,/同吃雞與前四率/);
  actions.planPivot();
  assert.deepEqual([...pEmblems],['殺戮者']);assert.ok(picked.includes(hero)&&picked.includes('凱爾'));
  for(const c of CHAMPS){
    const badge=pairBadges.find(k=>!pairIntrinsic(c.name,k));
    pairState.hero=c.name;pairState.owned=[badge];pairState.planKey='';
    const preview=planBlock();verify(preview);
    if(pairState.plan?.rows[0]?.out)assert.ok(!preview.includes('陣容吃雞率<b>'));
  }
  console.log('Checked emblem breakpoints, whole-deck sorting, missing data and item handoff.');

  function verifyFormation(deck,steps){
    assert.equal(steps.length,10);
    for(const [index,step] of steps.entries()){
      const {units,grid,gear,holder,tank}=step;
      const context=deck.name+' · '+(index+1)+' 人口';
      assert.equal(slots(units),index+1,context);
      assert.equal(new Set(units).size,units.length,context);
      assert.equal(grid.length,28,context);
      assert.deepEqual(grid.filter(Boolean).sort(),[...units].sort(),context);
      if(holder)assert.ok(units.includes(holder),context);
      if(tank)assert.ok(units.includes(tank),context);
      for(const n of units){
        assert.ok(Object.hasOwn(who,n),context);
        const items=gear[n];
        assert.ok(Array.isArray(items)&&items.length>=1&&items.length<=3,context+' '+n);
        assert.ok(items.every(pairKnown),context+' '+n);
        if(items.some(isGloves))assert.equal(items.length,1,context);
        const badges=items.filter(i=>i.startsWith('@'));
        assert.equal(new Set(badges).size,badges.length,context);
        assert.ok(badges.every(i=>!pairIntrinsic(n,i)),context+' '+n);
      }
    }
    assert.deepEqual([...steps[slots(deck.units)-1].units].sort(),[...deck.units].sort(),deck.name);
  }
  for(const deck of COMPS)verifyFormation(deck,formationSteps(deck,deck.carry));
  const mercury='水銀兜帽';
  const danceSteps=formationSteps(dance,hero,[slayer],[blade,mercury]);
  verifyFormation(dance,danceSteps);
  for(const level of [4,5,6,7,8,9]){
    const step=danceSteps[level-1];
    const expected=level<9?'吶兒':hero;
    assert.equal(step.holder,expected);
    assert.deepEqual([...step.gear[expected]].sort(),[slayer,blade,mercury].sort());
    assert.deepEqual(step.units.filter(n=>step.gear[n].includes(slayer)),[expected]);
  }
  assert.ok(danceSteps[4].units.includes('卡蜜兒'));
  assert.ok(danceSteps[5].units.includes('維爾戈'));
  assert.ok(danceSteps[6].units.includes('約瑞科')&&!danceSteps[6].units.includes('安妮'));
  assert.ok(danceSteps[7].units.includes('蓋倫')&&danceSteps[7].units.includes('梅爾'));
  assert.deepEqual([...formationSteps(dance,hero,['竊賊手套'])[8].gear[hero]],['竊賊手套']);
  assert.deepEqual([...formationSteps(dance,hero,[blade,blade],[gem])[8].gear[hero]].sort(),[blade,blade,gem].sort());
  const boardHTML=formationBlock('guide',dance,hero,[slayer],[blade,mercury]);
  verify(boardHTML);
  assert.match(boardHTML,/data-do="formLevel"/);
  assert.equal((boardHTML.match(/data-cell=/g)||[]).length,28);
  for(const n of dance.units)assert.ok(boardHTML.includes(n),n);
  for(const item of [slayer,blade,mercury])assert.ok(boardHTML.includes(pairName(item)),item);
  console.log('Checked 28-hex positioning, population changes and legal gear for all guides.');

  // Kai'Sa with an ordinary Rageblade can query either special category.
  // The ordinary and radiant versions are distinct in both the URL and the samples.
  const kaisa='凱莎',wits='智慧末刃',gold='聖光鬼索的狂暴之刃',goldGloves='聖光竊賊手套';
  const kaisaGear={...snapshot,rows:[[blade,56,14,4000],[wits,62,24,350],[gold,60,21,222],[goldGloves,49,9,170]]};
  const kaisaBuild={...build,items:[blade,wits,a]};
  const sample={...envelope,gear:{[kaisa]:kaisaGear},builds:{[kaisa]:[kaisaBuild]}};
  for(const rank of excludedRanks){
    const rejected=syncedData({...sample,gear:{[kaisa]:{...kaisaGear,rank}},builds:{[kaisa]:[{...kaisaBuild,rank}]}});
    assert.ok(!rejected.gear[kaisa]&&!rejected.builds[kaisa]);
  }
  networkState=syncedData(sample);
  assert.deepEqual(networkState.gear[kaisa].rows,kaisaGear.rows);
  assert.deepEqual(networkState.builds[kaisa][0].items,kaisaBuild.items);
  GEAR[kaisa].stats=networkState.gear[kaisa].rows;
  GEAR[kaisa].builds=networkState.builds[kaisa];
  champion(kaisa);
  verify(modal.innerHTML);
  assert.match(modal.innerHTML,/data-do="heroArtifact"/);
  assert.match(modal.innerHTML,/data-do="heroRadiant"/);
  actions.gearTab('rates');
  for(const [kind,names] of [['artifact',[wits]],['radiant',[gold,goldGloves]],['item',[blade]]]){
    actions.gearKind(kind);
    const table=$('#gearPanel').innerHTML;
    verify(table);
    assert.equal((table.match(/data-do="gearExpand"/g)||[]).length,names.length);
    for(const n of names)assert.ok(table.includes('data-key="'+n+'"'));
    actions.gearExpand(names[0]);
    if(kind!=='item'){
      assert.match($('#gearPanel').innerHTML,/data-do="heroOwned"/);
      assert.ok($('#gearPanel').innerHTML.includes(esc(SPECIAL_ITEMS[names[0]].effect)));
    }
  }
  pairData={...pairScope,heroes:{[kaisa]:[
    [blade,wits,a,200,122,44],[blade,gold,b,300,200,90],[blade,gem,b,400,270,130],
    [blade,wits,e,200,165,90],[blade,goldGloves,b,800,799,797]
  ]}};
  pairState.readAt=Date.now();
  for(const rank of excludedRanks)assert.deepEqual(pairRows({...pairData,rank},[blade],kaisa),[]);
  assert.equal(pairRows(pairData,[blade],kaisa).length,3);
  assert.equal(pairRows(pairData,[blade],kaisa,true).length,4);
  assert.deepEqual(pairRows(pairData,[gold],kaisa).map(r=>r.rest),[[blade,b]]);
  assert.deepEqual(pairHolders(wits).map(r=>[r.name,r.win,r.games]),[[kaisa,24,350]]);
  assert.deepEqual(pairHolders(gold).map(r=>[r.name,r.win,r.games]),[[kaisa,21,222]]);
  assert.equal(pairAddress([blade],kaisa),'gear?h=DA_Kaisa19&i='+encodeURIComponent(blade));
  location.hash='#'+pairAddress([blade],kaisa);visitSelection([blade],kaisa);
  assert.equal(pairState.filter,'all');
  assert.equal(pairState.results.length,3);
  for(const [kind,items,win] of [['artifact',[wits,a],22],['radiant',[gold,b],30],['normal',[gem,b],32.5]]){
    actions.pairFilter(kind);
    verify($('#pairResults').innerHTML);
    assert.equal(pairState.filter,kind);
    assert.equal(pairState.results.length,1);
    assert.deepEqual(pairState.results[0].rest,items);
    assert.equal(pairState.results[0].win,win);
  }
  actions.pairFilter('all');assert.equal(pairState.results.length,3);
  actions.pairOpen('1');
  for(const [kind,item] of [['artifact',wits],['radiant',gold]]){
    actions.pairKind(kind);
    const choices=$('#pairPickList').innerHTML;
    verify(choices);
    assert.ok(choices.includes('data-key="'+item+'"'));
    assert.ok(!choices.includes('data-key="'+goldGloves+'"'));
  }
  actions.pairPick(gold);visitSelection([blade,gold],kaisa);
  assert.deepEqual(pairState.results.map(r=>r.rest),[[b]]);
  actions.heroArtifact(kaisa);assert.equal(pairState.kind,'artifact');
  actions.pairPick(wits);visitSelection([wits],kaisa);
  assert.deepEqual(pairState.results.map(r=>r.rest),[[blade,a]]);
  actions.pairInfo(wits);verify(modal.innerHTML);
  assert.ok(modal.innerHTML.includes(esc(SPECIAL_ITEMS[wits].effect)));
  actions.heroRadiant(kaisa);assert.equal(pairState.kind,'radiant');
  actions.pairPick(goldGloves);visitSelection([goldGloves],kaisa);
  assert.equal(pairState.mode,'holders');
  assert.equal(pairState.results[0].games,170);
  // Live reports may include Radiant singles but omit every Radiant triple.
  pairData={...pairScope,heroes:{[kaisa]:[[blade,gem,b,400,270,130]]}};
  pairChoose([blade],kaisa);visitSelection([blade],kaisa);
  actions.pairFilter('radiant');
  assert.equal(pairState.results.length,0);
  const singlesOnly=$('#pairResults').innerHTML;
  verify(singlesOnly);
  assert.match(singlesOnly,/金裝單件參考/);
  assert.match(singlesOnly,/未限定同時持有鬼索的狂暴之刃/);
  assert.ok(singlesOnly.includes(gold)&&singlesOnly.includes('222'));
  assert.ok(!singlesOnly.includes(goldGloves)&&!singlesOnly.includes('class="pairBest"'));
  pairChoose([gold],kaisa);visitSelection([gold],kaisa);
  const guideOnly=$('#pairResults').innerHTML;
  verify(guideOnly);
  assert.match(guideOnly,/金裝組合的實際勝率未知/);
  assert.ok(guideOnly.includes('已選裝備單件參考')&&guideOnly.includes(gem));
  assert.equal(pairState.results.length,0);
  pairChoose([gem,gold],kaisa);visitSelection([gem,gold],kaisa);
  assert.ok($('#pairResults').innerHTML.includes('金裝組合的實際勝率未知'));
  assert.equal(pairState.results.length,0);
  assert.deepEqual([...formationSteps(dance,hero,[goldGloves])[8].gear[hero]],[goldGloves]);
  const specialSteps=formationSteps(dance,hero,[slayer],[wits,gold]);
  verifyFormation(dance,specialSteps);
  for(const step of specialSteps.filter(s=>s.holder)){
    assert.deepEqual([...step.gear[step.holder]].sort(),[slayer,wits,gold].sort());
  }
  const specialBoard=formationBlock('guide',dance,hero,[slayer],[wits,gold]);
  verify(specialBoard);
  assert.ok(specialBoard.includes(wits)&&specialBoard.includes(gold));
  console.log('Checked 68 special items, Master+ samples, item categories, shared links and board transfers.');

  // Stage/rarity eligibility and condition notes are authored guide data, never measured ranks.
  assert.deepEqual([AUG_SILVER.length,AUG_GOLD.length,AUG_PRISM.length],[89,138,119]);
  assert.equal(augPool.length,346);
  for(const a of augPool){
    assert.ok(a.name&&a.effect&&a.tip&&augKinds[a.kind]&&/^(2|3|4|23|34|234|24)$/.test(a.stages),a.name);
    for(const stage of a.stages){
      assert.equal(augList(stage,a.tier).filter(row=>row.name===a.name).length,1,a.name);
      const result=augParse('#'+augAddress({s:stage,t:a.tier,picks:[a.name]}));
      assert.deepEqual(result.picks,[a.name]);
      verify(augCard(a,result,0));
    }
  }
  for(const v of Object.values(augSamples)){
    location.hash='#'+augAddress(v);renderPage();
    assert.equal(view,'augments');
    assert.deepEqual(augState.picks,v.picks);
    assert.deepEqual(augState.items,v.items);
    assert.equal(augState.hero,v.hero);
    verify(main.innerHTML);verify($('#augList').innerHTML);
    assert.match(main.innerHTML,/大師以上增幅勝率暫無可核實樣本/);
    assert.doesNotMatch(main.innerHTML,/增幅勝率\s*[\d.]+%/);
  }
  location.hash='#'+augAddress(augSamples.morde);renderPage();
  assert.ok(main.innerHTML.includes('溢補')&&main.innerHTML.includes('殺戮轉已占一格'));
  actions.augItem('artifact');
  assert.deepEqual(pairState.choosing.items,['@殺戮者']);
  assert.equal(pairState.choosing.hero,hero);
  assert.equal(pairState.pick,1);assert.equal(pairState.kind,'artifact');
  actions.pairPick(wits);
  assert.equal(location.hash.replace(/^#/,''),pairAddress([slayer,wits],hero));
  location.hash='#'+augAddress(augSamples.kaisa);renderPage();
  assert.match(main.innerHTML,/鬼索加快凱莎普攻/);
  assert.ok(augMatches(AUG_find('驚豔全場 機率百分百'),'驚豔全場機率'));
  function AUG_find(n){return augPool.find(a=>a.name===n)}
  assert.ok(augMatches(AUG_find('天賜聖典II'),'天賜聖典2'));
  actions.augToggle('飛昇');assert.equal(augState.picks.length,3);actions.augReplace('0');
  assert.equal(augState.picks[0],'飛昇');assert.equal(augState.picks.length,3);
  actions.augRemove('飛昇');assert.equal(augState.picks.length,2);
  actions.augTier('s');assert.equal(augState.picks.length,0);
  actions.augToggle('盲盒');actions.augStage('4');assert.deepEqual(augState.picks,[]);
  actions.augToggle('盲盒');assert.ok(main.innerHTML.includes('14'));
  actions.augToggle('盲盒');assert.deepEqual(augState.picks,[]);
  actions.augTier('p');actions.augToggle('殺戮者之環');
  assert.equal(augTrait(AUG_find('殺戮者之環')),'殺戮者');
  // Returning from the same carry's gear picker must retain custom comparisons.
  actions.augToggle('聖物抉擇');actions.augToggle('天賜聖典III');
  const savedChoices=[...augState.picks];
  assert.equal(savedChoices.length,3);
  actions.augLoadout();
  location.hash='#'+pairAddress([blade,wits],kaisa);renderPage();
  actions.augGear();location.hash='#'+location.hash.replace(/^#/,'');renderPage();
  assert.deepEqual(augState.picks,savedChoices);
  assert.equal(augState.s,'4');assert.equal(augState.t,'p');
  assert.deepEqual(augState.items,[blade,wits]);
  const deep=augParse('#augments?t=constructor&s=__proto__&a=飛昇&a=飛昇&a=盲盒II&a=天賜聖典II&a=攜帶型打鐵舖&h=%3Cscript%3E&i=foo&u=constructor');
  assert.equal(deep.s,'3');assert.equal(deep.t,'g');assert.equal(deep.picks.length,3);
  assert.deepEqual(deep.items,[]);assert.deepEqual(deep.units,[]);assert.equal(deep.hero,'');
  formationBlock('guide',dance,hero,[slayer],[wits,gold]);
  actions.augDeck('guide');location.hash='#'+location.hash.replace(/^#/,'');renderPage();
  assert.deepEqual(augState.units,dance.units);assert.deepEqual(augState.items,[slayer]);
  assert.equal(augState.hero,hero);
  assert.ok(!main.innerHTML.includes('陣容吃雞率'));
  console.log('Checked 346 stage-aware augments, guide-only comparisons, context, links and swaps.');
  console.log('All checks passed',Object.keys(TRAIT_ART).length,Object.keys(ITEM_ART).length)
}
const scripts=['roster','meta','special','solver','app','live','pairs','plans','formation','aug-silver','aug-gold','aug-prism','augments'].map(readJS).join('\n');
vm.runInNewContext(scripts+'\n;('+runTests.toString()+')()',{
  URLSearchParams,
  console,verify,assert,setInterval(){},fetch:async()=>Response.json({}),AbortSignal,Response,document:{querySelector:mock,addEventListener(){}},window:{scrollTo(){},addEventListener(){}},location:{hash:''},history:{replaceState(){}},setTimeout:f=>f(),clearTimeout(){},localStorage:{getItem:()=>null,setItem(){}},performance
});





