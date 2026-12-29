
'use strict';
let networkState=null, liveMode='rank',liveSort='avg',requesting=false;
const stamp=ms=>new Date(ms).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
const validPatch=p=>/^19\.\d{1,2}[a-z]?$/.test(p);
const asPct=v=>Number.isFinite(v)&&v>=0&&v<=100;
const masterScope=x=>x?.rank==='MASTER_PLUS'&&x.source==='OP.GG'&&x.region==='global';
function syncedData(s){
  if(!masterScope(s)||!masterScope(s.board)||!validPatch(s.board.patch))return null;
  const board=s.board;
  if(!Array.isArray(board.decks)||!Number.isFinite(board.at)||board.decks.length<3||board.decks.some(d=>!d||typeof d.name!=='string'||!Number.isSafeInteger(d.games)||d.games<=0||!Array.isArray(d.units)||!d.units.every(n=>Object.hasOwn(who,n))||new Set(d.units).size!==d.units.length||d.units.length<5||slots(d.units)>10||!asPct(d.win)||!asPct(d.top4)||d.win>d.top4||!Number.isFinite(d.avg)||d.avg<1||d.avg>8))return null;
  const accepted={};
  for(const [name,record] of Object.entries(s.gear||{})){
    if(!masterScope(record))continue;
    const {rows,at,patch}=record;
    if(!Object.hasOwn(GEAR,name)||patch!==board.patch||!Number.isFinite(at)||!Array.isArray(rows)||rows.length<3)continue;
    if(!rows.every(r=>Array.isArray(r)&&r.length===4&&typeof r[0]==='string'&&itemDetails(r[0])&&asPct(r[1])&&asPct(r[2])&&r[1]>=r[2]&&Number.isSafeInteger(r[3])&&r[3]>0))continue;
    accepted[name]=record;
  }
  const builds={};
  for(const [name,rows] of Object.entries(s.builds||{})){
    if(!Object.hasOwn(GEAR,name)||!Array.isArray(rows)||!rows.length||rows.length>2)continue;
    if(rows.every(b=>masterScope(b)&&Number.isFinite(b.at)&&b.observedDuring===board.patch&&Array.isArray(b.items)&&b.items.length===3&&b.items.every(n=>typeof n==='string'&&itemDetails(n)&&!isGloves(n))&&asPct(b.win)&&asPct(b.top4)&&b.win<=b.top4&&Number.isSafeInteger(b.games)&&b.games>0))builds[name]=rows;
  }
  return {...s,gear:accepted,builds};
}
function gearVersion(name){
  const r=networkState?.gear?.[name];
  if(!r)return '尚無可核對的大師以上單件數據';
  return `OP.GG · 全球大師以上 · ${r.patch} · ${stamp(r.at)} 台北時間`;
}
function displaySync(){
  const el=$('#syncSummary');
  if(!el)return;
  const s=networkState||{},b=s.board;
  const count=Object.values(s.gear||{}).filter(g=>g.patch===b?.patch).length;
  const waitText=s.loading?'正在讀取統計':s.error==='season'?'新賽季需要更新英雄名單':s.error?'暫時無法取得完整統計':s.lastCheck?'尚未取得可核對的資料':'等待首次更新';
  const title=b?`大師以上 · ${b.patch} · ${b.decks.length} 套陣容`:'大師以上 · '+waitText;
  const combos=Object.keys(s.builds||{}).length;
  const dataNotice=b?`全球積分對戰 · 單件 ${count} 位英雄 · 三件套 ${combos} 位 · ${stamp(b.at)} 更新`:'只顯示攻略、站位與合成建議，待確認牌位後再列出成績。';
  const hint=b&&s.error?' · 本次同步未完成，保留上次的大師以上資料':s.progress?' · 裝備分批更新中':s.gearError?' · 部分英雄缺少同版樣本':'';
  el.innerHTML=`<div class="syncHead"><div><strong class="${b&&!s.error?'good':''}">${icon('chart')} ${title}</strong><span>${dataNotice}${hint}</span></div>
    <div class="syncActions">${b?tabs('syncMode',[['rank','版本排行'],['manual','攻略精選']],liveMode):''}<button class="link" data-do="readLatest" ${requesting?'disabled':''}>${icon('roll')} 重新讀取</button></div></div>`;
  const season=$('#seasonPatch');if(season)season.textContent=b?'大師+ '+b.patch:'攻略 19.2b';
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
  holder.innerHTML=`<div class="bar rankCaption"><h2>大師以上陣容排行</h2>${tabs('syncSort',[['avg','平均名次'],['top4','前四率'],['win','吃雞率']],liveSort)}</div>
  <p class="note">統計大師、宗師與菁英的積分對戰。<a href="https://op.gg/zh-tw/tft/meta-trends/comps?region=global&amp;tier=MASTER%2B" target="_blank" rel="noopener">OP.GG 原始排行</a> 包含同一陣容的變體，點英雄可查裝備。</p>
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
      for(const [name,g] of Object.entries(GEAR)){
        g.stats=checked.gear[name]?.rows||[];
        g.builds=checked.builds[name]||[];
      }
      if(modal.open&&gearView&&$('#gearPanel'))gearRefresh();
    }else if(!networkState?.board&&s&&!s.board){networkState={error:s.error,lastCheck:s.lastCheck}}
    else throw Error('schema');
  }catch{networkState={...(networkState||{}),error:'offline',loading:false}}
  finally{requesting=false;displaySync();actions.updatePairs?.();actions.augRefresh?.()}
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

