'use strict';
// Deck statistics and exact three-item statistics have different denominators.

function planChanges(units,badges){
  // Every selected emblem stays on the chosen hero. K/DA counts stars, not bodies.
  return badges.map(name=>{
    const steps=what[name].steps,weight=name==='K/DA'?2:1;
    const before=units.filter(n=>who[n].traits.includes(name)).length*weight;
    const after=before+weight;
    return {name,before,after,up:steps.some(n=>before<n&&n<=after),active:after>=steps[0]};
  });
}

function planFit(changes){
  if(!changes.length)return 0;
  return changes.reduce((sum,t)=>sum+Number(t.active)*3+Number(t.up),0);
}

function planLineup(d){
  return typeof d?.name==='string'&&Array.isArray(d.units)&&d.units.length>=5&&slots(d.units)<=10
    &&new Set(d.units).size===d.units.length&&d.units.every(n=>Object.hasOwn(who,n))
    &&d.units.filter(n=>n.startsWith('阿卡莉')).length<2;
}

function planValid(d){
  return planLineup(d)&&asPct(d.win)&&asPct(d.top4)&&d.win<=d.top4;
}

function planAdapt(decks,hero,badges){
  // A proposed substitution has no measured rates. Never copy the base deck's statistics.
  let best=null;
  const heroRole=who[hero].role.slice(2);
  for(const base of decks){
    for(const out of base.units){
      if(out===base.carry)continue;
      const units=base.units.map(n=>n===out?hero:n);
      if(slots(units)>10||units.filter(n=>n.startsWith('阿卡莉')).length>1)continue;
      const changes=planChanges(units,badges);
      const next=countBoard(units,CHAMPS,TRAITS,badges);
      const shared=who[hero].traits.filter(t=>next.active.includes(t)).length;
      const score=planFit(changes)*20+shared*4+next.active.length+(who[out].role.slice(2)===heroRole?3:0);
      if(!best||score>best.score)best={score,changes,deck:{name:base.name+' · 試組',units,carry:base.carry},out};
    }
  }
  return best;
}

function planCandidates(hero,owned,board,guide=COMPS){
  const badges=owned.filter(n=>n.startsWith('@')).map(n=>n.slice(1));
  if(!Object.hasOwn(who,hero)||new Set(badges).size!==badges.length||
    badges.some(n=>!Object.hasOwn(what,n)||!what[n].emblem||who[hero].traits.includes(n))){
    return {source:'invalid',rows:[],badges};
  }
  const live=board?.rank==='MASTER_PLUS'&&validPatch(board.patch)&&Array.isArray(board.decks)?board.decks.filter(planValid):[];
  const manual=guide.filter(planLineup);
  for(const [source,decks] of [['live',live],['guide',manual]]){
    const matching=decks.filter(d=>d.units.includes(hero));
    if(!matching.length)continue;
    const all=matching.map(deck=>({deck,changes:planChanges(deck.units,badges)}));
    const best=Math.max(...all.map(r=>planFit(r.changes)));
    let rows=all.filter(r=>planFit(r.changes)===best);
    if(source==='guide'){
      rows.sort((a,b)=>Number(b.deck.carry===hero)-Number(a.deck.carry===hero)||guideOrder(a.deck,b.deck));
      return {source,rows,badges,total:all.length,minGames:0};
    }
    const sampled=rows.filter(r=>Number.isSafeInteger(r.deck.games)&&r.deck.games>=100);
    if(sampled.length)rows=sampled;
    rows.sort((a,b)=>b.deck.win-a.deck.win||b.deck.top4-a.deck.top4||(b.deck.games||0)-(a.deck.games||0));
    return {source,rows,badges,total:all.length,minGames:sampled.length?100:0};
  }
  const adapted=planAdapt(live.length?live:manual,hero,badges);
  return {source:adapted?'adapted':'none',rows:adapted?[adapted]:[],badges};
}

function planMorde(deck,owned){
  const slayer=owned.includes('@殺戮者'),keepGnar=deck.units.includes('吶兒');
  const mid=['歐拉夫','吶兒','卡爾瑟斯','安妮','維爾戈','斯溫'];
  const keepViego=deck.units.includes('維爾戈');
  const gear=owned.map(pairName).join('、');
  const core=mid.map(n=>n==='安妮'?'約瑞科':n);
  const flex=['蓋倫','梅爾','凱爾','洛克'].filter(n=>deck.units.includes(n)).slice(0,2);
  const bridge=slots(deck.units)>=9&&flex.length===2?[...core,...flex]:null;
  const from=bridge||mid;
  const finish=deck.units.filter(n=>!from.includes(n)&&n!=='魔鬥凱薩');
  const drop=from.filter(n=>n!=='吶兒'&&!deck.units.includes(n));
  const swap=keepGnar?'吶兒要留場，先留替補或用拆卸器，再把裝備轉給魔鬥凱薩。':'再賣吶兒，把裝備轉給魔鬥凱薩。';
  return {
    early:{units:['歐拉夫','吶兒','卡爾瑟斯','安妮'],holder:'吶兒',
      text:`先開 3 殺五社，歐拉夫和安妮站前排。${gear}先給吶兒${!owned.some(item=>isGloves(item)||(SPECIAL_ITEMS[item]?.base||item)==='鬼索的狂暴之刃')&&owned.length<2?'，有鬼索也給他':''}。${slayer?'5 人口補卡蜜兒或維爾戈，開 2 殺戮者。':''}`},
    mid:{units:mid,holder:'吶兒',
      text:`6 人口上維爾戈、斯溫${slayer?'，卡蜜兒可以下場':''}。7～8 人口找到約瑞科就換下安妮。先留吶兒，上場的不同殺五社英雄合計 9 星就能解鎖魔鬥凱薩。`,
      hint:'歐拉夫、吶兒、卡爾瑟斯、維爾戈各 2 星，搭配 1 星約瑞科，正好 9 星。'},
    bridge:bridge&&{units:bridge,holder:'吶兒',
      text:`補${names(flex)}。血量低就先把約瑞科升到兩星穩住前排，血量穩再存錢升 9。魔鬥凱薩若提前到手，可以直接換裝。`},
    late:{units:deck.units,holder:'魔鬥凱薩',
      text:`買到魔鬥凱薩後，${swap}${drop.length?'換下'+names(drop)+'。':''}${finish.length?'補齊'+names(finish)+'。':''}${slayer&&keepViego?'保留維爾戈開殺戮者。':''}`}
  };
}

function planHolder(units,hero,badges,final,previous=''){
  if(units.includes(hero))return hero;
  const eligible=units.filter(n=>badges.every(b=>!who[n].traits.includes(b)));
  if(eligible.includes(previous))return previous;
  const score=n=>Number(!final.includes(n))*5+Number(who[n].role.slice(2)===who[hero].role.slice(2))*3
    +Number(who[n].role.slice(0,2)===who[hero].role.slice(0,2))+Number(who[n].range===who[hero].range);
  return eligible.sort((a,b)=>score(b)-score(a))[0]||'';
}

function planBudgetBoard(final,hero,badges,previous=[]){
  // Select actual final units when available, then complete a low-cost front and back line.
  const costCap=previous.length?3:2,size=previous.length?Math.min(6,slots(final)):4;
  const pool=CHAMPS.filter(c=>c.cost<=costCap&&!c.unlock);
  const units=[],front=c=>c.role.endsWith('坦克')||c.role.endsWith('鬥士');
  const links=new Set(final.flatMap(n=>who[n].traits).filter(t=>!what[t]?.unique));
  while(units.length<size){
    const hasFront=units.some(n=>front(who[n])),hasBack=units.some(n=>who[n].range>=3);
    const open=new Set(units.flatMap(n=>who[n].traits));
    const score=c=>{
      const shared=c.traits.reduce((sum,t)=>sum+Number(links.has(t))+Number(open.has(t))*2+Number(badges.includes(t))*3,0);
      return shared+Number(final.includes(c.name))*6+Number(hero===c.name)*15
        +Number(previous.includes(c.name))*3+Number(!hasFront&&front(c))*6+Number(!hasBack&&c.range>=3)*5;
    };
    const next=pool.filter(c=>!units.includes(c.name)).sort((a,b)=>score(b)-score(a)||a.cost-b.cost)[0];
    if(!next)break;
    units.push(next.name);
  }
  return units;
}

function planStages(deck,hero,owned){
  if(hero==='魔鬥凱薩')return planMorde(deck,owned);
  const final=deck.units,badges=owned.filter(n=>n.startsWith('@')).map(n=>n.slice(1));
  const guide=COMPS.find(c=>c.units.length===final.length&&c.units.every(n=>final.includes(n)));
  const start=guide?.early||planBudgetBoard(final,hero,badges);
  const middle=guide?.mid||planBudgetBoard(final,hero,badges,start);
  const earlyHolder=planHolder(start,hero,badges,final);
  const midHolder=planHolder(middle,hero,badges,final,earlyHolder);
  const gear=owned.map(pairName).join('、');
  const add=middle.filter(n=>!start.includes(n)),drop=start.filter(n=>!middle.includes(n));
  const priority=final.filter(n=>!middle.includes(n)&&n!==hero).sort((a,b)=>who[a].cost-who[b].cost).slice(0,3);
  const front=start.filter(n=>who[n].role.endsWith('坦克')||who[n].role.endsWith('鬥士'));
  const startText=front.length?names(front.slice(0,2))+'扛前排。':'前排先用到手的兩星坦克。';
  const itemsText=earlyHolder?`${gear}${hero===earlyHolder?'直接給':'先給'}${earlyHolder}。`:'先留著裝備，等合適的持有者上場。';
  const swapText=(add.length?'補上'+names(add)+'。':'')+(drop.length?'等替補到齊再換下'+names(drop)+'。':'');
  const temp=midHolder===hero?'裝備交給'+hero+'。':midHolder?(midHolder===earlyHolder?'繼續讓':'改讓')+midHolder+'暫拿裝備。':'先保留裝備。';
  const keep=midHolder&&midHolder!==hero&&final.includes(midHolder);
  const give=midHolder!==hero?`買到${hero}後把裝備轉給他。`+(keep?`${midHolder}也要留場，先留替補或用拆卸器。`:''):'';
  const ready=priority.length?'優先補'+names(priority)+'，血量不穩先把前排升到兩星。':'先把主力與前排升到兩星，再存錢升等。';
  return {
    early:{units:start,holder:earlyHolder,text:startText+itemsText},
    mid:{units:middle,holder:midHolder,text:swapText+temp,hint:who[hero].unlock?`${hero}解鎖條件為${who[hero].unlock}`:''},
    late:{units:final,holder:hero,text:give+ready}
  };
}

function planSummary(row,hero){
  const changes=row.changes;
  if(!changes.length)return '這套陣容包含'+esc(hero)+'。本次沒有指定轉職徽章，特性依場上英雄計算。';
  return changes.map(t=>{
    const active=what[t.name].steps.filter(n=>n<=t.after).pop();
    const need=what[t.name].steps.find(n=>n>t.after);
    const peers=row.deck.units.filter(n=>who[n].traits.includes(t.name));
    let msg=t.up?`開出 ${active} ${t.name}`:t.active?'維持 '+active+' '+t.name:'尚未啟動';
    if(!t.up&&need)msg+='，還差 '+(need-t.after)+(t.name==='K/DA'?' 星':' 人');
    const withWho=peers.length&&peers.length<=2?'，搭配'+names(peers):'';
    return `<p>${traitIcon(t.name)}<span><b>${esc(t.name)} ${t.before} → ${t.after}</b>　${esc(hero)}戴徽章${esc(withWho)}，${esc(msg)}。${t.name==='K/DA'?'依每位 2 星估算。':''}</span></p>`;
  }).join('');
}

function planStageCard(step,label,phase){
  return `<article class="routeStep">
    <div class="routePhase"><b>${label}</b><small>${slots(step.units)} 人口</small><button class="link foJump" data-do="formJump" data-key="${slots(step.units)}">看站位</button></div>
    <div class="routeBody">${phase==='late'?'':faces(step.units,'',true,'routeFaces')}
      <p>${esc(step.text)}</p>${step.hint?`<small>${esc(step.hint)}</small>`:''}
    </div>
  </article>`;
}

function planTraits(deck,badges){
  const stats=countBoard(deck.units,CHAMPS,TRAITS,badges);
  const active=stats.active.map(name=>[name,what[name].steps.filter(t=>t<=stats.counts[name]).pop()])
    .sort(([a,x],[b,y])=>Number(badges.includes(b))-Number(badges.includes(a))||y-x);
  if(!active.length)return '';
  return '<div class="pills routeTraits">'+active.map(([n,t])=>traitBtn(n,t)).join('')+
    (active.some(([n])=>n==='K/DA')?'<small>K/DA 以每位 2 星估算</small>':'')+'</div>';
}

function planPanel(){
  const p=pairState,hero=pairLocked(),board=networkState?.board;
  if(!hero||!p.owned.length)return '';
  const selection=planCandidates(hero,p.owned,board);
  const {rows,badges,source,minGames}=selection;
  if(source==='invalid')return '';
  if(!board&&networkState?.loading)return '<div class="pairWait">正在比對陣容與過渡路線…</div>';
  if(!rows.length)return '<p class="pairFoot">目前查不到包含這位英雄的陣容，暫無可比較的成績。</p>';
  const active=Math.max(0,rows.findIndex(r=>r.deck.units.join('|')===p.planKey));
  const row=rows[active],d=row.deck,live=source==='live',adapted=source==='adapted';
  const stages=planStages(d,hero,p.owned);
  p.plan={rows,badges,active};
  const picks=rows.length<2?[]:rows.map((r,i)=>`<button data-do="planPick" data-key="${i}" aria-pressed="${i===active}"><span>${esc(r.deck.name)}</span> <b>${live?per(r.deck.win):slots(r.deck.units)+' 人口'}</b></button>`);
  const heading=adapted?'陣容試組':source==='guide'?'攻略備選':row.changes.some(t=>!t.active)?'徽章未啟動 · 陣容參考':rows.length===1?'符合條件的陣容':active===0?'陣容吃雞率最高':'其他陣容';
  const condition=!badges.length?'':row.changes.every(t=>t.up)?'、戴上徽章能啟動或提升特性':'、優先讓徽章啟動或提升特性';
  const sample=minGames?'、至少 100 場':'';
  const scope=adapted?`目前沒有包含${hero}的大師以上陣容樣本。建議用${hero}替換${row.out}，換人後的勝率未知。`:
    live?`大師以上 · 比較 ${rows.length} 套含${hero}${condition}${sample}的陣容。成績涵蓋整套陣容的所有出裝，未限定${hero}持有${p.owned.map(pairName).join('、')}。`:
    `暫無包含${hero}的大師以上陣容統計。依英雄與特性選出 ${rows.length} 套攻略，點人口看站位與裝備。`;
  const version=live?`${board.source?board.source+' · ':''}大師以上 · ${board.patch} · ${stamp(board.at)}${networkState?.error?' · 上次資料':''}`:
    adapted?'依英雄特性試組':'19.2b 攻略 · 依特性與主力搭配';
  const score=!live?'':`<div class="routeScore">
    <span>陣容吃雞率<b>${per(d.win)}</b></span><span>前四率<b>${per(d.top4)}</b></span>
    <span>場次<b>${Number.isSafeInteger(d.games)&&d.games>0?fmtGames(d.games):'未提供'}</b></span></div>`;
  const tag=d.carry&&d.units.includes(d.carry)?` · 主力 ${esc(short(d.carry))}`:'';
  return `<div class="routeTop bar"><div><span class="routeMark">${icon('layers')}${heading}</span>
      <h2>${esc(d.name)}</h2><small>${slots(d.units)} 人口${tag}${live&&d.games>0&&d.games<100?' · 小樣本':''}</small></div>${score}</div>
    <p class="routeScope">${esc(scope)}</p>
    ${faces(d.units,d.carry,true,'routeFinal')}
    ${planTraits(d,badges)}
    <div class="routeEffect">${planSummary(row,hero)}</div>
    ${picks.length>1?`<div class="routeChoices" aria-label="切換陣容"><small>比較陣容</small>${picks.join('')}</div>`:''}
    ${formationBlock('plan',d,hero,p.owned,p.results?.[0]?.rest||[])}
    <div class="bar routeTitle"><h3>前中期怎麼過渡</h3><small>過渡建議 · 點頭像看解鎖條件</small></div>
    <div class="routeSteps">${planStageCard(stages.early,'前期','early')}${planStageCard(stages.mid,'中期','mid')}${stages.bridge?planStageCard(stages.bridge,'過渡','bridge'):''}${planStageCard(stages.late,'成形','late')}</div>
    <div class="bar routeEnd"><small>${esc(version)}</small>${btn('planPivot','整隊帶入轉陣助手','swap')}</div>`;
}

function planBlock(){
  const html=planPanel();
  return html?`<section class="planCard" id="planCard" aria-label="推薦陣容與過渡">${html}</section>`:'';
}

function planPick(k){
  const p=pairState,r=p.plan?.rows[Number(k)];
  if(!r)return;
  p.planKey=r.deck.units.join('|');
  $('#planCard').innerHTML=planPanel();
  $('#planCard [aria-pressed="true"]')?.focus?.({preventScroll:true});
}

function planPivot(){
  const p=pairState.plan,row=p?.rows[p.active];
  if(!row)return;
  picked=[pairLocked(),...row.deck.units.filter(n=>n!==pairLocked())];
  pEmblems=[...p.badges];pivotStyle='全部';go('pivot');
}

Object.assign(actions,{planPick,planPivot});
