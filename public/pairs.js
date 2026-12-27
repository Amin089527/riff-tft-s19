'use strict';
// A selection consumes slots one at a time, even for two copies of the same item.
function pairRemaining(triple,owned){
  const rest=triple.slice(0,3);
  for(const n of owned){
    const i=rest.indexOf(n);
    if(i<0)return null;
    rest.splice(i,1);
  }
  return rest;
}
function pairCompare(a,b,sort){
  return b[sort]-a[sort]||b.games-a.games||b.win-a.win||a.name.localeCompare(b.name,'zh-TW');
}
function pairRows(data,owned,hero='',allowExtra=false){
  const rows=[];
  for(const [name,records] of Object.entries(data?.heroes||{})){
    if(!Object.hasOwn(who,name)||(hero&&name!==hero)||!Array.isArray(records))continue;
    if(owned.some(n=>n.startsWith('@')&&who[name].traits.includes(n.slice(1))))continue;
    for(const row of records){
      if(!Array.isArray(row)||row.length!==6||!row.includes(owned[0])||row.includes('竊賊手套'))continue;
      const rest=pairRemaining(row,owned);
      if(!rest||rest.some(n=>!pairKnown(n)||(n.startsWith('@')&&(!allowExtra||who[name].traits.includes(n.slice(1))))))continue;
      const [,,,games,top,wins]=row;
      if(![games,top,wins].every(Number.isSafeInteger)||games<=0||wins<0||wins>top||top>games)continue;
      rows.push({name,rest,games,top4:top*100/games,win:wins*100/games});
    }
  }
  return rows;
}
const pairBadges=TRAITS.filter(t=>t.emblem).map(t=>'@'+t.name);
const pairKnown=n=>typeof n==='string'&&(Object.hasOwn(RECIPES,n)||pairBadges.includes(n));
const pairName=n=>n.startsWith('@')?n.slice(1)+'徽章':gearLabel(n);
const pairPic=n=>n.startsWith('@')?'<span class="pairBadge">'+traitIcon(n.slice(1))+'</span>':gearPic(n);
const pairState={owned:['@保鑣'],sort:'win',min:100,hero:'',mode:'sets',limit:10,kind:'badge',pick:0,q:'',moreBadges:false};
let pairData=null,pairLoading=false,pairFailed=false;
const pairAddress=items=>'gear?'+items.map(n=>'i='+encodeURIComponent(n)).join('&');
function pairChoose(items){
  if(!items.length||items.length>2||!items.every(pairKnown))return;
  if(items.includes('竊賊手套'))items=['竊賊手套'];
  if(items.length===2&&items[0]===items[1]&&items[0].startsWith('@'))return;
  if(modal.open)modal.close();
  go(pairAddress(items));
}
function pairSlot(n,i){
  const p=pairState;
  if(i&&p.owned[0]==='竊賊手套')return '<p class="pairWarn">竊賊手套會佔用三格，另外兩件由遊戲隨機給予。下方只比較持有者。</p>';
  return '<div class="pairSlot '+(n?'filled':'vacant')+'"><button data-do="pairOpen" data-key="'+i+'">'+
    (n?pairPic(n):icon('plus'))+'<span><small>'+(i?'已有第二件':'已持有')+'</small><b>'+(n?esc(pairName(n)):'加入第二件')+'</b></span>'+icon('down')+'</button>'+
    (n&&p.owned.length>1?ib('pairRemove','移除'+pairName(n),'close',String(i)):'')+'</div>';
}
function pairChooser(){
  const p=pairState, term=p.q.trim();
  const names=p.kind==='badge'?pairBadges:Object.keys(RECIPES);
  const filtered=names.filter(n=>!(p.pick===1&&n==='竊賊手套')&&match(term,pairName(n),n,n.startsWith('@')?[what[n.slice(1)].id,n.slice(1)+'轉職',n.slice(1).replace('鑣','鏢')]:[RECIPES[n].en,...RECIPES[n].parts]));
  $('#pairPickList').innerHTML=filtered.map(n=>'<button class="pairOption" data-do="pairPick" data-key="'+esc(n)+'" aria-pressed="'+(n===p.owned[p.pick])+'" '+(n.startsWith('@')&&p.owned[1-p.pick]===n?'disabled':'')+'>'+pairPic(n)+'<span>'+esc(pairName(n))+'</span></button>').join('')||'<p class="note">找不到符合的項目，試試另一個分類。</p>';
}
function pairOpen(i){
  const p=pairState;p.pick=i;p.kind=p.owned[i]?.startsWith('@')?'badge':'item';p.q='';
  pop(i?'選擇第二件裝備':'選擇手上的裝備','<div id="pairPickTabs"></div>'+search('pairQ','搜尋裝備或特性')+'<div id="pairPickList"></div>');
  pairPickTabs();pairChooser();
}
function pairPickTabs(){
  $('#pairPickTabs').innerHTML=tabs('pairKind',[['badge','轉職徽章'],['item','一般成裝']],pairState.kind);
}
async function fetchPairs(){
  if(pairLoading)return;
  pairLoading=true;pairFailed=false;
  if(view==='gear')drawPairs();
  try{
    const res=await fetch('api/pairs.json',{cache:'no-store',signal:AbortSignal.timeout(18000)});
    if(!res.ok)throw Error('no results');
    const data=await res.json();
    if(!data?.heroes||!Number.isFinite(data.at)||!validPatch(data.observedDuring)||!Object.keys(data.heroes).length)throw Error('schema');
    if(!pairData||data.at>=pairData.at)pairData=data;
  }catch{pairFailed=true}
  finally{pairLoading=false;if(view==='gear')drawPairs()}
}
function showPairs(){
  if(view!=='gear'){go('gear');return}
  const p=pairState;
  const selected=new URLSearchParams(location.hash.split('?')[1]||'').getAll('i').filter(pairKnown).slice(0,2);
  if(selected.length===2&&selected[0]===selected[1]&&selected[0].startsWith('@'))selected.pop();
  const gloves=selected.includes('竊賊手套');
  p.owned=gloves?['竊賊手套']:selected.length?selected:['@保鑣'];p.mode=gloves?'holders':'sets';p.limit=10;p.hero='';p.min=100;p.moreBadges=false;
  main.innerHTML=pageHead('配裝查詢','選出手上的轉職徽章或成裝，找出誰適合拿、剩下的格子該補什麼。',btn('pairShare','複製配裝連結','copy'))+
    '<div class="pairWrap"><aside class="panel pairAside"><div class="bar"><h2>我手上的裝備</h2><button class="link" data-do="pairClear">保鑣範例</button></div>'+
    pairSlot(p.owned[0],0)+pairSlot(p.owned[1],1)+
    '<div class="pairShort"><small>快速查單件</small><div>'+['@保鑣','@奧術大師','精進之矛','嗜血者','鬼索的狂暴之刃','寶石手套'].map(n=>'<button data-do="pairQuick" data-key="'+esc(n)+'" aria-pressed="'+(p.owned[0]===n)+'">'+pairPic(n)+esc(pairName(n))+'</button>').join('')+'</div></div>'+
    '<div class="pairHelp">'+p.owned.map(n=>n.startsWith('@')?'<b>'+esc(pairName(n))+'</b><p>'+esc(what[n.slice(1)].desc)+'</p>':'<b>'+esc(gearLabel(n))+'</b><p>'+RECIPES[n].parts.map(gearLabel).join(' ＋ ')+'</p>').join('')+'</div></aside>'+
    '<section id="pairResults" aria-live="polite"></section></div>';
  drawPairs();
  if(!pairData||Date.now()-(p.readAt||0)>900000){p.readAt=Date.now();void fetchPairs()}
}
function pairHolders(item){
  let rows=[];
  if(item.startsWith('@')){
    for(const r of pairData?.holders?.[item]||[]){
      if(!Array.isArray(r)||!Object.hasOwn(who,r[0])||who[r[0]].traits.includes(item.slice(1)))continue;
      if(asPct(r[1])&&asPct(r[2])&&r[1]>=r[2]&&Number.isSafeInteger(r[3])&&r[3]>0)rows.push({name:r[0],top4:r[1],win:r[2],games:r[3]});
    }
  }else{
    for(const [name,g] of Object.entries(networkState?.gear||{})){
      const row=g.rows.find(r=>r[0]===item);
      if(row&&Object.hasOwn(who,name))rows.push({name,top4:row[1],win:row[2],games:row[3],at:g.at});
    }
  }
  return rows;
}
function pairCell(n){
  return '<button class="pairPart" data-do="pairInfo" data-key="'+esc(n)+'" title="查看'+esc(pairName(n))+'">'+pairPic(n)+'<span>'+esc(pairName(n))+'</span></button>';
}
function pairLine(r,i){
  const p=pairState, c=who[r.name];
  const cells=r.rest?r.rest.map(pairCell).join(''):p.owned[0]==='竊賊手套'?pairCell('竊賊手套'):'<button class="link" data-do="pairFocus" data-key="'+esc(r.name)+'">看整套搭配 '+icon('down')+'</button>';
  return '<article class="pairLine'+(i===0?' lead':'')+'">'+
   '<button class="pairHero" data-do="champ" data-key="'+esc(r.name)+'">'+portrait(r.name)+'<span><b>'+esc(short(r.name))+'</b><small>'+c.cost+' 費 · '+esc(c.role)+'</small></span></button>'+
   '<div class="pairParts">'+cells+'</div><div class="pairNums">'+
   [['win','吃雞率',per(r.win)],['top4','前四率',per(r.top4)],['games','場次',fmtGames(r.games)]].map(([key,label,value])=>'<span class="'+(key===p.sort?'emph':'')+'"><small>'+label+'</small><b>'+value+'</b></span>').join('')+'</div>'+
   '<div class="pairDo">'+(r.games<100?'<small>樣本少</small>':'')+btn('pairPivot','找轉陣','swap','',String(i))+'</div></article>';
}
function drawPairs(){
  const p=pairState, box=$('#pairResults');
  if(!box||view!=='gear')return;
  if(!pairData){
    box.innerHTML=pairFailed?empty('暫時讀不到配裝統計，請稍後再試。','pairRefresh','重試'):'<div class="panel pairWait">正在讀取 OP.GG 配裝統計…</div>';return;
  }
  const first=p.owned[0], single=p.owned.length===1, singleTitle=first.startsWith('@')?'徽章持有者':'單件持有者';
  const holders=single?pairHolders(first):[];
  const gloves=first==='竊賊手套', sets=p.mode==='sets'&&!gloves;
  const pool=sets?pairRows(pairData,p.owned,'',p.moreBadges):holders;
  const heroes=[...new Set(pool.map(r=>r.name))].sort((a,b)=>who[a].cost-who[b].cost||a.localeCompare(b,'zh-TW'));
  const prices={'$3':'前期 1～3 費','$4':'4 費以下','$5':'5 費以上'};
  const byCost=Object.hasOwn(prices,p.hero);
  const data=pool.filter(r=>byCost?(p.hero==='$5'?who[r.name].cost>=5:who[r.name].cost<=Number(p.hero[1])):!p.hero||p.hero===r.name);
  const ranked=data.filter(r=>r.games>=p.min).sort((a,b)=>pairCompare(a,b,p.sort));
  p.results=ranked;
  const criteria=[['win','吃雞率'],['top4','前四率'],['games','場次']];
  const dropdown=(id,label,options,selected)=>'<select id="'+id+'" aria-label="'+label+'">'+options.map(([v,k])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select>';
  const time=sets||first.startsWith('@')?pairData.at:Math.max(...holders.map(h=>h.at||0),0);
  const canCompare=single&&holders.length>0;
  let html='<div class="bar pairSwitch">'+(gloves?'<h2>竊賊手套持有者</h2>':canCompare?tabs('pairMode',[['sets','三件套搭配'],['holders',singleTitle]],p.mode):'<h2>三件套搭配</h2>')+
    '<span class="pairStamp">OP.GG · '+(time?stamp(time):'')+' '+ib('pairRefresh','重新讀取配裝統計','roll')+'</span></div>'+
    '<div class="pairFilters">'+tabs('pairSort',criteria,p.sort)+
    dropdown('pairHero','限定英雄',[['','所有英雄'],...Object.entries(prices),...[...new Set([...heroes,...(p.hero&&!byCost?[p.hero]:[])])].map(n=>[n,n])],p.hero)+
    dropdown('pairMin','最低場次',[1000,500,100,50,30,10,1].map(n=>[n,n===1?'所有場次':'至少 '+fmtGames(n)+' 場']),p.min)+'</div>'+
    '<div class="bar pairCut"><span>'+ranked.length.toLocaleString('en-US')+(sets?' 組配裝':' 位持有者')+' · '+(sets?'同一名英雄穿齊三件':'另外兩格不限')+'</span>'+
    (sets?'<label><input type="checkbox" id="pairExtra" '+(p.moreBadges?'checked':'')+'> 含其他轉職</label>':'')+'</div>';
  if(pairFailed)html+='<p class="pairWarn">這次更新失敗，暫時保留上次的資料。</p>';
  if(networkState?.board?.patch&&pairData.observedDuring!==networkState.board.patch)html+='<p class="pairWarn">陣容已改版，配裝還是上次的資料。</p>';
  if(!ranked.length){
    const intrinsic=p.hero&&!byCost&&p.owned.some(n=>n.startsWith('@')&&who[p.hero].traits.includes(n.slice(1)));
    let reason=data.length?'沒有達到門檻的組合。最多只有 '+fmtGames(Math.max(...data.map(r=>r.games)))+' 場。':intrinsic?'這位英雄已經有該特性，無法再戴同一枚徽章。':'OP.GG 沒有收錄符合這些條件的配裝。';
    const help=data.length?btn('pairAny','查看小樣本','chart'):p.hero?btn('pairFocus','查看其他英雄','users','',''):!single?btn('pairRemove','只保留第一件','minus','','1'):canCompare&&sets?btn('pairMode','看誰適合拿','users','','holders'):btn('pairOpen','改選裝備','swap','','0');
    html+='<div class="panel pairNone"><h3>'+reason+'</h3>'+help+'</div>';
  }else{
    const r=ranked[0], key=criteria.find(x=>x[0]===p.sort)[1];
    const stat=p.sort==='games'?fmtGames(r.games)+' 場':per(r[p.sort]);
    const label=p.owned.map(pairName).join(' ＋ ');
    const rec=r.rest?'再補 <b>'+r.rest.map(pairName).map(esc).join(' ＋ ')+'</b>':gloves?'另外兩件會隨機變動':'其他裝備不限';
    html+='<section class="pairTip">'+icon('spark')+'<div><span>'+(r.games<100?'小樣本參考':'符合條件中'+key+'最高')+'</span><p>'+esc(label)+' 給 <b>'+esc(r.name)+'</b>，'+rec+'。'+key+' <strong>'+stat+'</strong></p></div></section>';
    html+='<div class="pairList">'+ranked.slice(0,p.limit).map(pairLine).join('')+'</div>';
    if(ranked.length>p.limit)html+=btn('pairNext','再看 '+Math.min(10,ranked.length-p.limit)+' 組','down','pairNext');
  }
  html+='<p class="pairFoot">來源未標示裝備版號。'+(sets?'只比較三件裝備完全相符的對局，點裝備看配方。':'持有者的成績包含多種出裝，不能當成指定三件套的勝率。')+'吃雞率是拿第一名的比例，前四率是打進前四的比例。場次少、後期才拿到的裝備或高費英雄都可能讓結果偏高。</p>';
  box.innerHTML=html;
}
function pairInfo(n){
  if(!pairKnown(n))return;
  const t=n.startsWith('@')?what[n.slice(1)]:null;
  const add=pairState.owned.length===1&&n!=='竊賊手套';
  pop(pairName(n),'<div class="pairExplain">'+pairPic(n)+'<div>'+(t?'<b>'+t.steps.join(' / ')+' 人啟動</b>':'<b>'+RECIPES[n].parts.map(k=>gearPic(k)+gearLabel(k)).join(' ＋ ')+'</b>')+'<p>'+esc(t?t.desc:RECIPES[n].effect)+'</p></div></div><div class="actions">'+(add?btn('pairLock','設為已有第二件','lock','primary',n):'')+btn('gearFrom','只查這一件','shield','',n)+'</div>');
}
Object.assign(actions,{
  updatePairs(){
    if(view!=='gear'||pairLoading)return;
    if(networkState?.pairTime>pairData?.at)void fetchPairs();
    else if(pairData)drawPairs();
  },
  gearPage:showPairs,gearFrom:n=>pairChoose([n]),pairInfo,
  pairLock:n=>pairChoose([pairState.owned[0],n]),
  pairShare:()=>copyText(location.origin+location.pathname+'#'+pairAddress(pairState.owned),'配裝連結'),
  pairQuick:n=>pairChoose([n]),
  pairClear(){pairState.owned=['@保鑣'];pairState.sort='win';go('gear')},
  pairRefresh(){void fetchPairs();if(typeof readCurrent==='function')void readCurrent()},
  pairOpen:k=>pairOpen(+k),
  pairKind(k){pairState.kind=k;pairState.q='';$('#pairQ').value='';pairPickTabs();pairChooser()},
  pairPick(n){const a=[...pairState.owned];a[pairState.pick]=n;pairChoose(a)},
  pairRemove(k){const a=[...pairState.owned];a.splice(+k,1);pairChoose(a)},
  pairMode(k){pairState.mode=k;pairState.limit=10;pairState.hero='';drawPairs()},
  pairSort(k){pairState.sort=k;pairState.limit=10;drawPairs()},
  pairFocus(n){pairState.hero=n;pairState.mode=pairState.owned[0]==='竊賊手套'?'holders':'sets';pairState.limit=10;drawPairs()},
  pairNext(){pairState.limit+=10;drawPairs()},
  pairAny(){pairState.min=1;drawPairs()},
  pairPivot(i){
    const result=pairState.results[Number(i)];
    if(!result)return;
    picked=[result.name];pEmblems=[...pairState.owned,...(result.rest||[])].filter(x=>x.startsWith('@')).map(x=>x.slice(1));
    pivotStyle='全部';go('pivot');
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='pairQ'){pairState.q=e.target.value;pairChooser()}
});
document.addEventListener('change',e=>{
  const {id,value,checked}=e.target;
  if(id==='pairHero')pairState.hero=value;
  else if(id==='pairMin')pairState.min=Number(value);
  else if(id==='pairExtra')pairState.moreBadges=checked;
  else return;
  pairState.limit=10;drawPairs();
});
if(view==='gear')showPairs();

