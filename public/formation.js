'use strict';
// A level is a complete board. Counted slots can exceed the number of pieces (Baron).
const formationStore=Object.create(null);

function formRoster(deck,hero,owned){
  const final=deck.units,cap=slots(final),morde=hero==='魔鬥凱薩';
  const stages=planStages(deck,hero,owned),early=stages.early.units,mid=stages.mid.units;
  const boards=[];
  const fit=(c,units,goal)=>{
    const allies=new Set(units.flatMap(n=>who[n].traits));
    const links=c.traits.filter(t=>allies.has(t)&&!what[t]?.unique).length;
    const front=units.some(n=>who[n].range<=2),back=units.some(n=>who[n].range>2);
    return Number(goal.includes(c.name))*8+links*2+Number(!front&&c.range===1||!back&&c.range>2)*4;
  };
  function fill(units,limit,goal){
    const capCost=limit<=2?1:limit<=4?2:limit<=6?3:4;
    while(slots(units)<limit){
      const choices=CHAMPS.filter(c=>!units.includes(c.name)&&c.cost<=capCost&&!c.unlock);
      choices.sort((a,b)=>fit(b,units,goal)-fit(a,units,goal)||b.cost-a.cost);
      units.push(choices[0].name);
    }
    return units;
  }
  for(let level=1;level<=10;level++){
    const prev=boards.at(-1)||[];
    let units;
    if(level===cap)units=final.slice();
    else if(level>cap)units=fill([...prev],level,[]);
    else if(level<4){
      if(morde)units=['吶兒','歐拉夫','卡爾瑟斯'].slice(0,level);
      else units=fill([...prev],level,early);
    }else if(level===4)units=[...early];
    else if(level===5&&morde)units=[...early,owned.includes('@殺戮者')?'卡蜜兒':'維爾戈'];
    else if(level===5)units=fill([...early],level,mid);
    else if(level===6)units=[...mid];
    else if(morde&&stages.bridge&&level===8)units=[...stages.bridge.units];
    else if(morde&&level===7&&stages.bridge){
      const core=mid.map(n=>n==='安妮'?'約瑞科':n);
      units=[...core,stages.bridge.units[6]];
    }else{
      const keep=prev.filter(n=>final.includes(n));
      const ready=final.filter(n=>!prev.includes(n)&&who[n].cost<=4&&who[n].minLevel<=level)
        .sort((a,b)=>Number(b===hero)-Number(a===hero)||who[a].cost-who[b].cost);
      units=[...keep,...ready,...prev.filter(n=>!keep.includes(n))].slice(0,level);
      fill(units,level,final);
    }
    boards.push(units);
  }
  return {boards,stages};
}

function formGrid(units,tank,holder,carry){
  const grid=Array(28).fill(''),blocked=new Set();
  function place(n,order){
    if(!n||!units.includes(n)||grid.includes(n))return;
    const i=order.concat(Array.from(grid.keys())).find(i=>!grid[i]&&!blocked.has(i));
    grid[i]=n;
  }
  if(units.includes('阿姆姆')){
    place('阿姆姆',[0]);[1,7,8].forEach(i=>blocked.add(i));
  }
  const melee=n=>who[n].range<=2;
  if(tank&&melee(tank))place(tank,[3,4,2]);
  // Keep the pull adjacent to the central tank, while the back line splits across two sides.
  place('魔鬥凱薩',[2,4,9,10]);
  place('奈德麗',[16,18,17]);
  place('維爾戈',[11,9,12,8]);
  place('卡蜜兒',[11,9]);
  place('姬亞娜',[9,10]);
  place('賈克斯',[1,5,2]);
  place('洛克',[6,5]);
  const front=[4,2,5,1,6,0,10,8,12,9,11,7,13];
  const back=[27,21,24,26,22,25,23,20,14,18,16,19,15,17];
  if(units.includes('吶兒')&&holder==='吶兒')place('吶兒',[22]);
  if(units.includes('梅爾'))place('梅爾',[27,21]);
  if(units.includes('卡爾瑟斯')&&units.includes('歐拉夫'))place('卡爾瑟斯',units.includes('梅爾')?[24]:[26]);
  const ordered=[...new Set([tank,holder,carry,...units])].filter(n=>units.includes(n));
  for(const n of ordered){
    const c=who[n];
    if(!melee(n))place(n,back);
    else if(c.range===2)place(n,[10,9,11,8,12,7,13,...front]);
    else if(c.role.endsWith('刺客'))place(n,[6,0,12,8,...front]);
    else if(c.role.endsWith('坦克'))place(n,[3,...front]);
    else place(n,[2,4,1,5,9,11,0,6,...front]);
  }
  return grid;
}

function formKit(deck,guide,n){
  const sample=deck.loadouts?.[n];
  if(Array.isArray(sample)&&sample.length&&sample.length<=3&&sample.every(k=>typeof k==='string'&&(Object.hasOwn(RECIPES,k)||Object.hasOwn(SPECIAL_ITEMS,k)))){
    const gloves=sample.find(isGloves);
    return gloves?[gloves]:[...sample];
  }
  if(n===guide?.carry)return [...guide.items];
  if(n===guide?.tank)return [...guide.tankItems];
  return GEAR[n].kit.slice(0,3);
}

function formationSteps(deck,hero,owned=[],rest=[]){
  const final=deck.units,cap=slots(final);
  const guide=COMPS.find(c=>c.units.length===final.length&&c.units.every(n=>final.includes(n)));
  const {boards,stages}=formRoster(deck,hero,owned);
  const badges=owned.filter(n=>n.startsWith('@')).map(n=>n.slice(1));
  const tankScore=n=>Number(who[n].role.endsWith('坦克'))*20+Number(n===guide?.tank)*50+Number(n==='約瑞科')*8+who[n].cost;
  const bestTank=units=>units.filter(n=>who[n].range<=2).sort((a,b)=>tankScore(b)-tankScore(a))[0]||'';
  const finalTank=bestTank(final);
  let kit=owned.concat(rest).slice(0,3);
  if(!kit.length)kit=formKit(deck,guide,hero);
  else if(kit.some(isGloves))kit=[kit.find(isGloves)];
  else for(const n of [...formKit(deck,guide,hero),...GEAR[hero].kit]){
    if(kit.length===3)break;
    // When no exact build exists, a radiant item fills its ordinary slot.
    const base=SPECIAL_ITEMS[n]?.base||n;
    if(!isGloves(n)&&!kit.some(k=>(SPECIAL_ITEMS[k]?.base||k)===base))kit.push(n);
  }
  const allBadges=kit.filter(n=>n.startsWith('@')).map(n=>n.slice(1));
  let last='';
  return boards.map((units,index)=>{
    const level=index+1;
    const anchor=[stages.early,stages.mid,stages.bridge,stages.late].find(s=>s&&slots(s.units)===level);
    const preferred=hero==='魔鬥凱薩'&&level<cap?'吶兒':anchor?.holder||last;
    const holder=planHolder(units,hero,allBadges,final,preferred);
    last=holder;
    const earlyAnnie=hero==='魔鬥凱薩'&&units.includes('安妮')&&!units.includes('約瑞科');
    const tank=earlyAnnie?'安妮':bestTank(units);
    const carry=units.includes(deck.carry)?deck.carry:'';
    const gear=Object.fromEntries(units.map(n=>[n,formKit(deck,guide,n)]));
    if(holder)gear[holder]=[...kit];
    const tankTemp=tank&&finalTank&&tank!==holder&&tank!==finalTank&&!final.includes(tank)&&!units.includes(finalTank)&&finalTank!==hero&&who[finalTank].role.endsWith('坦克');
    if(tankTemp)gear[tank]=formKit(deck,guide,finalTank);
    const focus=holder||carry||tank||units[0];
    const other=carry&&carry!==focus?carry:units.filter(n=>n!==focus&&n!==tank&&who[n].range>2)
      .sort((a,b)=>Number(b==='梅爾')-Number(a==='梅爾')||who[b].cost-who[a].cost)[0];
    const order=[...new Set([focus,tank,other,...units].filter(Boolean))];
    const grid=formGrid(units,tank,holder,carry);
    return {level,units,holder,tank,gear,order,grid,other,carry,finalTank,tankTemp,focus,hero,cap,badges};
  });
}

function formPriority(step,n){
  if(n===step.holder)return n!==step.hero?'代拿':step.carry===n?'主輸出':step.tank===n&&who[n].role.endsWith('坦克')?'主坦':'指定英雄';
  if(n===step.tank)return step.tankTemp?'代拿坦裝':'主坦';
  if(n===step.other)return step.level>=7?(n===step.carry?'主輸出':'副輸出'):'有餘裝';
  return '可空裝';
}

function formAdvice(step,previous,owned,exact){
  const {level,hero,holder,tank,units,finalTank,tankTemp,cap}=step;
  const text=[];
  if(level>cap)text.push('延伸試擺，新增棋子後沒有對應的陣容勝率。');
  if(hero==='魔鬥凱薩'&&level<cap){
    if(level===3)text.push('先開 3 殺五社，吶兒和卡爾瑟斯分站後排。');
    if(level===5&&units.includes('卡蜜兒'))text.push('吶兒戴殺戮轉，和卡蜜兒開 2 殺戮者。');
    if(level===6)text.push('留下不同的殺五社棋子，優先湊兩星。');
    if(level>=7)text.push('歐拉夫、吶兒、卡爾瑟斯、維爾戈各 2 星，加 1 星約瑞科，合計 9 星解鎖魔鬥凱薩。');
  }
  if(previous?.holder&&previous.holder!==holder&&holder){
    const from=previous.holder;
    text.push((units.includes(from)?'用拆卸器或先留替補，':'')+'把'+from+'的裝備交給'+holder+'。');
  }
  if(holder&&holder!==hero)text.push(holder+'先代拿'+hero+'的裝備。');
  if(!holder&&owned.length)text.push('這一輪沒有合適的代拿英雄，先保留手上的裝備。');
  if(previous?.tankTemp&&units.includes(finalTank)&&previous.tank!==finalTank)text.push('把'+previous.tank+'的坦裝轉給'+finalTank+'。');
  else if(tankTemp)text.push(tank+'暫拿'+finalTank+'的坦裝。');
  if(level===cap&&hero==='魔鬥凱薩'&&units.includes('約瑞科'))text.push('魔鬥凱薩貼著約瑞科站，朝敵人密集的一側拉人。');
  if(units.includes('阿姆姆'))text.push('阿姆姆旁邊留空，讓他獨自扛傷。');
  if(units.includes('巴龍納什'))text.push('巴龍納什占 2 人口。');
  if(!text.length)text.push('讓前排先接戰，遠程輸出分邊站，避開範圍傷害。');
  if(owned.some(isGloves))text.push(pairName(owned.find(isGloves))+'會占用三格，不需再給其他裝備。');
  else if(!exact&&owned.length)text.push('缺少符合條件的三件套，其餘裝備按攻略建議搭配。');
  return text.join('');
}

function formPicture(step,selected,mirrored,key){
  const rows=[];
  for(let row=0;row<4;row++){
    const cells=[];
    for(let col=0;col<7;col++){
      const n=step.grid[row*7+(mirrored?6-col:col)];
      const index=row*7+col;
      if(!n){cells.push(`<span class="foCell" data-cell="${index}" aria-hidden="true"></span>`);continue}
      const label=`${n}，第 ${row+1} 排第 ${col+1} 格，${formPriority(step,n)}`;
      const lit=n===step.holder||n===step.tank;
      cells.push(`<button class="foCell foOccupied${lit?' core':''}" data-cell="${index}" data-do="formFocus" data-key="${key}|${n}" aria-label="${label}" aria-pressed="${n===selected}" title="${label}" style="--border:${colors[who[n].cost]}">
        <span class="foHex"><img src="portraits/${who[n].key}.webp" alt=""></span>
        <span class="foTag">${esc(short(n))}</span></button>`);
    }
    rows.push(`<div class="foLane"><span class="foRow">${row+1}</span>${cells.join('')}</div>`);
  }
  return `<div class="foField" aria-label="站位圖，敵方在上，每排從左邊開始數"><div class="foNorth">敵方方向</div>
    <div class="foMatrix">${rows.join('')}</div><small>我方後排</small></div>`;
}

function formItem(n,item,full=false){
  const label=esc(pairName(item)),badge=item.startsWith('@');
  const detail=badge?'特性':itemKind(item)==='item'?'配方':kindName(itemKind(item))+'用途';
  return `<button class="foItem${full?' foNamed':''}" data-do="formRecipe" data-key="${esc(n+'|'+item)}" title="${label}" aria-label="${esc(n)}的${label}，查看${detail}">${pairPic(item)}${full?`<span>${label}</span>`:''}</button>`;
}

function formCoord(step,n,flip){
  const i=step.grid.indexOf(n);
  return (Math.floor(i/7)+1)+' 排 '+(flip?7-i%7:i%7+1)+' 格';
}

function formBody(state){
  const {steps,key,level,flip,owned,exact}=state,step=steps[level-1],previous=steps[level-2];
  const {units,gear,order,cap}=step;
  const selected=units.includes(state.selected)?state.selected:step.focus;
  const add=previous?units.filter(n=>!previous.units.includes(n)):units;
  const drop=previous?previous.units.filter(n=>!units.includes(n)):[];
  const phase=level>cap?'延伸試擺':level===cap?'成形':level<=4?'開局':level<=6?'中期':'過渡';
  const mark=(n)=>`<button data-do="formFocus" data-key="${key}|${n}" class="foWho" aria-label="在棋盤標出${n}" aria-pressed="${selected===n}">
    ${portrait(n)}<span><b>${esc(short(n))}</b><small>${formCoord(step,n,flip)}</small></span></button>`;
  const list=order.map(n=>`<div class="foUnit${n===selected?' on':''}">${mark(n)}
    <span class="foRole${n===step.holder?' foMain':n===step.tank?' shield':''}">${formPriority(step,n)}</span>
    <div class="foItems">${gear[n].map(item=>formItem(n,item)).join('')}</div></div>`).join('');
  const stages=steps.map(s=>`<button data-do="formLevel" data-key="${key}|${s.level}" aria-label="${s.level} 人口${s.level===cap?' 成形':s.level>cap?' 延伸試擺':''}" aria-pressed="${s.level===level}" class="${s.level>cap?'foExtra':s.level===cap?'foCap':''}">${s.level}</button>`).join('');
  return `<div class="bar foHeading"><h3>${icon('grid')} 站位與配裝</h3><div class="augFoTools">${btn('augDeck','比較增幅','diamond','',key)}<button class="foFlip" data-do="formFlip" data-key="${key}" aria-pressed="${flip}">${icon('swap')} 左右換邊</button></div></div>
    <div class="foLevels" aria-label="選擇人口"><small>人口</small>${stages}</div>
    <div class="foChange" aria-live="polite"><b>${level} 人口 · ${phase}</b>${drop.length?`<span class="foDrop">換下 ${names(drop)}</span>`:''}${add.length?`<span>上場 ${names(add)}</span>`:''}</div>
    <div class="foColumns"><div class="foLeft">
      ${formPicture(step,selected,flip,key)}
      <div class="foSelected"><div class="bar"><b>${selected} <small>${formCoord(step,selected,flip)}</small></b><button class="link" data-do="champ" data-key="${selected}">英雄詳情</button></div>
        <div class="foItems">${gear[selected].map(item=>formItem(selected,item,true)).join('')}</div>
        <small>${selected===step.holder&&owned.length?'已帶入你選的裝備。':formPriority(step,selected)==='可空裝'?'不用優先做裝，有剩下的裝備再選。':''}點裝備看${gear[selected].some(i=>i.startsWith('@'))?'特性、':''}用途與配方。</small>
      </div>
    </div>
    <div class="foRoster"><div class="bar"><b>裝備分配</b><small>先給上方核心英雄</small></div>${list}</div></div>
    <p class="foAdvice">${icon('spark')}<span>${esc(formAdvice(step,previous,owned,exact))}</span></p>
    <small class="foNotes">從上往下數排，從左往右數格。點棋子看裝備名稱，點道具看用途。每位英雄的裝備都可按需求取捨，神器和金裝無法用散件直接合成。站位與換牌為攻略建議，配裝缺資料時沿用英雄攻略。</small>`;
}

function formationBlock(key,deck,hero,owned=[],rest=[]){
  if(!deck.units.includes(hero))hero=deck.units.find(n=>!who[n].role.endsWith('坦克'))||deck.units[0];
  const id=[hero,...deck.units].join('|'),prev=formationStore[key];
  const same=prev?.id===id;
  const state={id,key,owned,deck,hero,exact:owned.length+rest.length===3,steps:formationSteps(deck,hero,owned,rest),
    level:same?prev.level:slots(deck.units),flip:same&&prev.flip,selected:same?prev.selected:''};
  formationStore[key]=state;
  return `<section class="foBox" id="formation-${key}" aria-label="${esc(deck.name)}站位與裝備">${formBody(state)}</section>`;
}

function formChange(k,action){
  const [key,arg]=k.split('|'),state=formationStore[key],box=$('#formation-'+key);
  if(!state||!box)return;
  if(action==='formLevel'){
    if(!state.steps[Number(arg)-1])return;
    state.level=Number(arg);state.selected='';
  }else if(action==='formFocus')state.selected=arg;
  else state.flip=!state.flip;
  const wasCell=document.activeElement?.hasAttribute?.('data-cell');
  box.innerHTML=formBody(state);
  const target=action==='formFocus'?(wasCell?'.foCell':'.foWho')+'[aria-pressed="true"]':action==='formFlip'?'.foFlip':'.foLevels [aria-pressed="true"]';
  box.querySelector?.(target)?.focus({preventScroll:true});
}

function formRecipe(k){
  const [name,item]=k.split('|');
  if(!Object.hasOwn(who,name)||!pairKnown(item))return;
  if(item.startsWith('@')){traitDetail(item.slice(1));return}
  const choose=Object.hasOwn(SPECIAL_ITEMS,item)?ownedAction(item,'formOwned',k):'';
  const note=isGloves(item)?'手套會占用三格，成績包含每回合隨機取得的裝備。':'此處為'+esc(name)+'持有這一件裝備的統計，其他兩格和陣容不限。';
  pop(esc(name)+' · '+esc(pairName(item)),recipe(item,GEAR[name])+'<p class="note">'+note+'</p>'+choose);
}

Object.assign(actions,{
  formLevel:k=>formChange(k,'formLevel'),
  formFocus:k=>formChange(k,'formFocus'),
  formFlip:k=>formChange(k,'formFlip'),
  formRecipe,
  formOwned(k){
    const [name,item]=k.split('|');
    if(Object.hasOwn(who,name)&&Object.hasOwn(SPECIAL_ITEMS,item))pairChoose([item],name);
  },
  formJump(k){
    formChange('plan|'+k,'formLevel');
    $('#formation-plan')?.scrollIntoView({block:'start'});
  }
});
