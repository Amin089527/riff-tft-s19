
'use strict';
let networkState=null, liveMode='rank',liveSort='avg',requesting=false;
const stamp=ms=>new Date(ms).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
const validPatch=p=>/^19\.\d{1,2}[a-z]?$/.test(p);
const asPct=v=>Number.isFinite(v)&&v>=0&&v<=100;
function syncedData(s){
  if(!s||!s.board||!validPatch(s.board.patch))return null;
  const board=s.board;
  if(!Array.isArray(board.decks)||!Number.isFinite(board.at)||board.decks.length<3||board.decks.some(d=>!Array.isArray(d.units)||d.units.length<5||slots(d.units)>10||!d.units.every(n=>Object.hasOwn(who,n))||!asPct(d.win)||!asPct(d.top4)||d.win>d.top4||!Number.isFinite(d.avg)||d.avg<1||d.avg>8))return null;
  const accepted={};
  for(const [name,record] of Object.entries(s.gear||{})){
    const {rows,at,patch}=record;
    const measured=patch===null&&record.source==='opgg-item'&&validPatch(record.observedDuring);
    if(!Object.hasOwn(GEAR,name)||(!validPatch(patch)&&!measured)||!Number.isFinite(at)||!Array.isArray(rows)||rows.length<3)continue;
    if(!rows.every(r=>Array.isArray(r)&&r.length===4&&Object.hasOwn(RECIPES,r[0])&&asPct(r[1])&&asPct(r[2])&&r[1]>=r[2]&&Number.isSafeInteger(r[3])&&r[3]>0))continue;
    accepted[name]=record;
  }
  const builds={};
  for(const [name,rows] of Object.entries(s.builds||{})){
    if(!Object.hasOwn(GEAR,name)||!Array.isArray(rows)||!rows.length||rows.length>2)continue;
    if(rows.every(b=>b&&Number.isFinite(b.at)&&b.observedDuring===board.patch&&Array.isArray(b.items)&&b.items.length===3&&b.items.every(n=>Object.hasOwn(RECIPES,n))&&asPct(b.win)&&asPct(b.top4)&&b.win<=b.top4&&Number.isSafeInteger(b.games)&&b.games>0))builds[name]=rows;
  }
  return {...s,gear:accepted,builds};
}
function gearVersion(name){
  const r=networkState?.gear?.[name];
  const later=networkState?.board?.patch;
  if(r?.source==='opgg-item'&&r.patch===null)return (r.observedDuring===later?'':'上次資料 · ')+'OP.GG · 來源未標版號 · '+stamp(r.at)+' 台北時間';
  if(!r)return `${later&&later!=='19.2b'?'此英雄仍用前版數據 · ':''}OP.GG 19.2b · 全球積分對戰 · 全牌階 · 2026/12/27`;
  return `${r.patch!==later?'前版數據 · ':''}OP.GG ${r.patch} · ${stamp(r.at)} 台北時間`;
}
function displaySync(){
  const el=$('#syncSummary');
  if(!el)return;
  const s=networkState||{},b=s.board;
  const count=Object.values(s.gear||{}).filter(g=>g.patch===b?.patch).length;
  const observed=Object.values(s.gear||{}).filter(g=>g.source==='opgg-item'&&g.observedDuring===b?.patch);
  const waitText=s.loading?'正在讀取統計':s.error==='season'?'新賽季需要更新英雄名單':s.error?'暫時無法取得完整統計':s.lastCheck?'尚未取得可核對的資料':'等待首次更新';
  const title=b?`${b.patch} · ${b.decks.length} 套陣容`:waitText;
  const combos=Object.keys(s.builds||{}).length;
  const items=observed.length||combos?`裝備統計未標版號　單件 ${observed.length+count} 位 · 三件套 ${combos} 位`:`同版裝備 ${count} / ${CHAMPS.length} 位`;
  const dataNotice=b?`陣容更新於 ${stamp(b.at)}　${items}`:'目前使用 19.2b 備份 · 2026/12/27';
  const hint=b&&s.error?' · 本次同步未完成，保留上次資料':s.progress?' · 裝備分批更新中':s.gearError?' · 缺資料時沿用備份':'';
  el.innerHTML=`<div class="syncHead"><div><strong class="${b&&!s.error?'good':''}">${icon('chart')} ${title}</strong><span>${dataNotice}${hint}</span></div>
    <div class="syncActions">${b?tabs('syncMode',[['rank','版本排行'],['manual','攻略精選']],liveMode):''}<button class="link" data-do="readLatest" ${requesting?'disabled':''}>${icon('roll')} 重新讀取</button></div></div>`;
  const season=$('#seasonPatch');if(season)season.textContent=b?'統計 '+b.patch:'攻略 19.2b';
  const guide=$('#guideList'),ranks=$('#liveRankings');
  if(!guide||!ranks)return;
  guide.hidden=!!b&&liveMode==='rank';
  ranks.hidden=!guide.hidden;
  if(!ranks.hidden)showRanks();
}
let liveFormation='';
function showRanks(){
  const holder=$('#liveRankings'),b=networkState?.board;
  if(!holder||!b)return;
  const sorted=b.decks.map((d,i)=>({...d,i})).sort((a,b)=>liveSort==='avg'?a.avg-b.avg:b[liveSort]-a[liveSort]);
  holder.innerHTML=`<div class="bar rankCaption"><h2>版本陣容排行</h2>${tabs('syncSort',[['avg','平均名次'],['top4','前四率'],['win','吃雞率']],liveSort)}</div>
  <p class="note">資料取自 <a href="https://op.gg/zh-tw/tft/meta-trends/comps" target="_blank" rel="noopener">OP.GG</a>，點英雄看裝備，選「攻略精選」查 19.2b 的站位與換牌。</p>
  <section class="list syncList">${sorted.map(d=>`<article class="syncLine"><div><b>${esc(d.name)}</b><small>${slots(d.units)} 人口${d.games>0?' · '+fmtGames(d.games)+' 場':''}</small></div>
    ${faces(d.units,d.carry,true,'compact')}
    <div class="syncStat"><div><small>平均名次</small>${d.avg.toFixed(2)}</div><div><small>前四率</small>${per(d.top4)}</div><div><small>吃雞率</small>${per(d.win)}</div></div>
    <div class="syncLinks">${btn('rankBoard',liveFormation===d.units.join('|')?'收起站位':'站位配裝','grid','foOpen',d.i)}${btn('syncPivot','找轉陣','swap','',d.i)}${btn('syncCalc','算特性','calc','',d.i)}</div></article>
    ${liveFormation===d.units.join('|')?formationBlock('live',d,d.carry):''}`).join('')}</section>`;
}
async function readCurrent(){
  if(requesting)return;
  requesting=true;
  if(!networkState)networkState={loading:true};
  displaySync();
  try{
    const reply=await fetch('api/current.json',{cache:'no-store',signal:AbortSignal.timeout(9000)});
    if(!reply.ok)throw Error('io');
    const s=await reply.json(),checked=syncedData(s);
    if(checked){
      const old=networkState?.board;
      if(old&&old.at>checked.board.at)throw Error('stale');
      networkState=checked;
      for(const [name,r] of Object.entries(checked.gear))GEAR[name].stats=r.rows;
      for(const [name,g] of Object.entries(GEAR))g.builds=checked.builds[name]||[];
    }else if(!networkState?.board&&s&&!s.board){networkState={error:s.error,lastCheck:s.lastCheck}}
    else throw Error('schema');
  }catch{networkState={...(networkState||{}),error:'offline',loading:false}}
  finally{requesting=false;displaySync();actions.updatePairs?.()}
}
Object.assign(actions,{
  syncHeader:displaySync,
  readLatest:readCurrent,
  syncMode(k){liveMode=k;displaySync()},
  syncSort(k){liveSort=k;showRanks()},
  rankBoard(i){
    const deck=networkState?.board?.decks[i];if(!deck)return;
    const signature=deck.units.join('|');
    liveFormation=liveFormation===signature?'':signature;
    showRanks();
    if(liveFormation)$('#formation-live')?.scrollIntoView({block:'start'});
  },
  syncPivot(i){const d=networkState?.board?.decks[i];if(!d)return;picked=[...d.units];pEmblems=[];pivotStyle='全部';go('pivot')},
  syncCalc(i){const d=networkState?.board?.decks[i];if(!d)return;opt={...defaults(),level:slots(d.units),include:[...d.units],maxCost:7,emblems:[],target:0};go('ladder')},
});
readCurrent();
setInterval(()=>{if(!document.hidden&&!modal.open)readCurrent()},900000);

