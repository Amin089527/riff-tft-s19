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
function pairScopeOK(data){
  const current=networkState?.board;
  return masterScope(data)&&data.schema===4&&Number.isFinite(data.at)&&validPatch(data.observedDuring)
    &&(!current||(masterScope(current)&&current.patch===data.observedDuring))
    &&(!networkState?.pairTime||networkState.pairTime===data.at);
}
function pairRows(data,owned,hero='',allowExtra=false){
  const rows=[];
  if(!pairScopeOK(data))return rows;
  for(const [name,records] of Object.entries(data?.heroes||{})){
    if(!Object.hasOwn(who,name)||(hero&&name!==hero)||!Array.isArray(records))continue;
    if(owned.some(n=>n.startsWith('@')&&who[name].traits.includes(n.slice(1))))continue;
    for(const row of records){
      if(!Array.isArray(row)||row.length!==6||!row.includes(owned[0])||row.slice(0,3).some((n,i)=>isGloves(n)||!pairKnown(n)||(SPECIAL_ITEMS[n]?.unique&&row.indexOf(n)!==i)))continue;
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
const pairKnown=n=>typeof n==='string'&&(!!itemDetails(n)||pairBadges.includes(n));
const pairName=n=>n.startsWith('@')?n.slice(1)+'徽章':gearLabel(n);
const pairPic=n=>n.startsWith('@')?'<span class="pairBadge">'+traitIcon(n.slice(1))+'</span>':gearPic(n);
const pairState={owned:['@保鑣'],filter:'all',sort:'win',min:100,hero:'',mode:'sets',limit:10,kind:'badge',pick:0,q:'',moreBadges:false};
let pairData=null,pairLoading=false,pairFailed=false;
const pairLocked=()=>Object.hasOwn(who,pairState.hero)?pairState.hero:'';
const pairIntrinsic=(name,n)=>!!name&&n.startsWith('@')&&who[name].traits.includes(n.slice(1));
const pairAddress=(items,hero='')=>{
  const query=new URLSearchParams();
  if(Object.hasOwn(who,hero))query.set('h',who[hero].key);
  for(const n of items)query.append('i',n);
  return 'gear?'+query;
};
function pairChoose(items,hero=pairLocked()){
  if(!items.length||items.length>2||!items.every(pairKnown))return;
  if(items.some(isGloves))items=[items.find(isGloves)];
  if(items.length===2&&items[0]===items[1]&&(items[0].startsWith('@')||SPECIAL_ITEMS[items[0]]?.unique))return;
  if(modal.open)modal.close();
  go(pairAddress(items,hero));
}
function pairHeroPicker(){
  pop('選擇英雄',search('pairHeroQ','搜尋英雄，例如魔鬥凱薩')+'<div id="pairHeroList"></div>');
  pairHeroList('');
  $('#pairHeroQ').focus();
}
function pairHeroList(q){
  const list=CHAMPS.filter(c=>match(q,champAliases(c),c.traits,c.role)).sort((a,b)=>a.cost-b.cost);
  $('#pairHeroList').innerHTML=list.map(c=>'<button class="pairOption" data-do="pairSelectHero" data-key="'+esc(c.name)+'" aria-pressed="'+(pairLocked()===c.name)+'">'+portrait(c.name)+'<span>'+esc(short(c.name))+'<small>'+c.cost+' 費</small></span></button>').join('')||'<p class="note">找不到這位英雄。</p>';
}
function pairHeroSlot(){
  const name=pairLocked();
  return '<div class="pairSlot heroSlot"><button data-do="pairHeroPicker" aria-label="'+(name?'更換英雄 '+esc(name):'選擇英雄')+'">'+
    (name?portrait(name):icon('users'))+'<span><small>'+(name?'已鎖定英雄':'目前比較所有英雄')+'</small><b>'+(name?esc(name):'選擇英雄')+'</b></span>'+icon('down')+'</button>'+
    (name?ib('pairUnlock','解除英雄限制','close'):'')+'</div>';
}
function pairSlot(n,i){
  const p=pairState;
  if(i&&isGloves(p.owned[0]))return '<p class="pairWarn">'+esc(p.owned[0])+'會佔用三格，另外兩件由遊戲隨機給予。下方只比較持有者。</p>';
  return '<div class="pairSlot '+(n?'filled':'vacant')+'"><button data-do="pairOpen" data-key="'+i+'">'+
    (n?pairPic(n):icon('plus'))+'<span><small>'+(i?'已有第二件':'已持有')+'</small><b>'+(n?esc(pairName(n)):'加入第二件')+'</b></span>'+icon('down')+'</button>'+
    (n&&p.owned.length>1?ib('pairRemove','移除'+pairName(n),'close',String(i)):'')+'</div>';
}
function pairChooser(){
  const p=pairState, term=p.q.trim(),{hero,items}=p.choosing;
  const names=p.kind==='badge'?pairBadges:p.kind==='item'?Object.keys(RECIPES):Object.keys(SPECIAL_ITEMS).filter(n=>itemKind(n)===p.kind);
  const filtered=names.filter(n=>{
    if(p.pick===1&&isGloves(n))return false;
    const alias=n.startsWith('@')?[what[n.slice(1)].id,n.slice(1)+'轉職',n.slice(1).replace('鑣','鏢')+'轉職',n.slice(1).replace(/者$/,'')+'轉職']:[itemDetails(n).en,...itemDetails(n).parts,kindName(itemKind(n)),...(itemKind(n)==='radiant'?['光明'+n.slice(2),'金裝'+n.slice(2),'金'+n.slice(2),'聖光'+itemDetails(n).base]:[])];
    return match(term,pairName(n),n,alias);
  });
  $('#pairPickList').innerHTML=filtered.map(n=>{
    const why=pairIntrinsic(hero,n)?'已有此特性':n.startsWith('@')&&items[1-p.pick]===n?'已選此徽章':SPECIAL_ITEMS[n]?.unique&&items[1-p.pick]===n?'每人限一件':'';
    return '<button class="pairOption" data-do="pairPick" data-key="'+esc(n)+'" aria-pressed="'+(n===items[p.pick])+'" '+(why?'disabled':'')+'>'+pairPic(n)+'<span>'+esc(pairName(n))+(why?'<small>'+why+'</small>':'')+'</span></button>';
  }).join('')||'<p class="note">找不到符合的項目，試試另一個分類。</p>';
}
function pairOpen(i,freshHero='',kind='',initial=null){
  // Keep the picker separate from the current results. Cancelling must not change the query.
  const p=pairState,hero=freshHero||pairLocked(),items=initial??(freshHero?[]:p.owned);
  p.choosing={hero,items};p.pick=i;p.kind=kind||itemKind(items[i]);p.q='';
  const header=hero?'<div class="pairPicking">'+portrait(hero)+'<div><b>'+esc(hero)+'</b><small>'+(i?'已持有'+esc(pairName(items[0]))+'，再選一件查最後一格':'選一件你有的裝備，查剩下兩格')+'</small></div></div>':'';
  pop(i?'選擇第二件裝備':'選擇手上的裝備',header+'<div id="pairPickTabs"></div>'+search('pairQ','搜尋裝備或特性')+'<div id="pairPickList"></div>');
  pairPickTabs();pairChooser();
}
function pairPickTabs(){
  $('#pairPickTabs').innerHTML=tabs('pairKind',['badge','item','artifact','radiant'].map(k=>[k,kindName(k)]),pairState.kind);
}
async function fetchPairs(){
  if(pairLoading)return;
  pairLoading=true;pairFailed=false;
  if(view==='gear')drawPairs();
  try{
    const res=await fetch('api/pairs.json'+(networkState?.pairTime?'?v='+networkState.pairTime:''),{cache:'no-store',signal:AbortSignal.timeout(18000)});
    if(!res.ok)throw Error('no results');
    const data=await res.json();
    if(!pairScopeOK(data)||!data.heroes||!Object.keys(data.heroes).length)throw Error('schema');
    if(!pairScopeOK(pairData)||data.at>=pairData.at)pairData=data;
  }catch{pairFailed=true}
  finally{pairLoading=false;if(view==='gear')drawPairs()}
}
function showPairs(){
  if(view!=='gear'){go('gear');return}
  const p=pairState, query=new URLSearchParams(location.hash.split('?')[1]||'');
  p.planKey='';p.plan=null;
  const hero=CHAMPS.find(c=>c.key===query.get('h'))?.name||'';
  const selected=query.getAll('i');
  if((query.has('h')&&!hero)||selected.length>2||!selected.every(pairKnown)){
    main.innerHTML=empty('連結中的英雄或裝備無法辨識。','pairClear','回到配裝查詢');return;
  }
  if(selected.length===2&&selected[0]===selected[1]&&(selected[0].startsWith('@')||SPECIAL_ITEMS[selected[0]]?.unique))selected.pop();
  const gloves=selected.find(isGloves);
  p.example=!selected.length&&!hero;
  p.filter='all';p.owned=gloves?[gloves]:p.example?['@保鑣']:selected;
  p.mode=gloves?'holders':'sets';p.limit=10;p.hero=hero;p.sort='win';p.min=100;p.autoMin=!!hero;p.moreBadges=false;p.results=[];
  const shortcuts=['@殺戮者','@保鑣','@奧術大師','精進之矛','嗜血者','鬼索的狂暴之刃','寶石手套'].filter(n=>!pairIntrinsic(hero,n));
  main.innerHTML=pageHead(hero?esc(hero)+'的配裝':'配裝查詢',hero?'選一件查另外兩件，選兩件查最後一格。下方可比較陣容和前中期過渡。':'先選英雄，再挑一般成裝、神器、金裝或徽章。也可以直接選裝備，比較誰最適合拿。',p.owned.length?btn('pairShare','複製配裝連結','copy'):'')+
    '<div class="pairWrap"><aside class="panel pairAside">'+pairHeroSlot()+
    '<div class="bar"><h2>我手上的裝備</h2>'+(hero?'<button class="link" data-do="champ" data-key="'+esc(hero)+'">英雄詳情</button>':'<button class="link" data-do="pairClear">保鑣範例</button>')+'</div>'+
    (p.owned.length?
    pairSlot(p.owned[0],0)+pairSlot(p.owned[1],1):
    btn('heroEmblem','選轉職徽章','shield','primary',hero)+btn('heroItem','選一般成裝','sword','',hero)+btn('heroArtifact','選神器','spark','',hero)+btn('heroRadiant','選金裝','crown','',hero))+
    '<div class="pairShort"><small>快速查單件</small><div>'+shortcuts.map(n=>'<button data-do="pairQuick" data-key="'+esc(n)+'" aria-pressed="'+(p.owned.length===1&&p.owned[0]===n)+'">'+pairPic(n)+esc(pairName(n))+'</button>').join('')+'</div></div>'+
    (hero?btn('augGear','帶入配裝比較增幅','diamond','augLink'):'')+
    '<div class="pairHelp">'+p.owned.map(n=>n.startsWith('@')?'<b>'+esc(pairName(n))+'</b><p>'+esc(what[n.slice(1)].desc)+'</p>':'<b>'+esc(gearLabel(n))+'</b><p>'+(SPECIAL_ITEMS[n]?'<span class="specialTag">'+kindName(itemKind(n))+'</span> '+esc(SPECIAL_ITEMS[n].effect):RECIPES[n].parts.map(gearLabel).join(' ＋ '))+'</p>').join('')+'</div></aside>'+
    '<section id="pairResults" aria-live="polite"></section></div>';
  drawPairs();
  if(!p.owned.length)return;
  if(!pairData||Date.now()-(p.readAt||0)>900000){p.readAt=Date.now();void fetchPairs()}
}
function pairHolders(item){
  let rows=[];
  if(!pairScopeOK(pairData))return rows;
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
  const cells=r.rest?r.rest.map(pairCell).join(''):isGloves(p.owned[0])?pairCell(p.owned[0]):'<button class="link" data-do="pairFocus" data-key="'+esc(r.name)+'">看整套搭配 '+icon('down')+'</button>';
  const locked=pairLocked()&&r.rest;
  return '<article class="pairLine'+(i===0?' lead':'')+(locked?' lockedLine':'')+'">'+
   (locked?'<b class="pairRank">'+String(i+1).padStart(2,'0')+'</b>':'<button class="pairHero" data-do="champ" data-key="'+esc(r.name)+'">'+portrait(r.name)+'<span><b>'+esc(short(r.name))+'</b><small>'+c.cost+' 費 · '+esc(c.role)+'</small></span></button>')+
   '<div class="pairParts">'+cells+'</div><div class="pairNums">'+
   [['win','吃雞率',per(r.win)],['top4','前四率',per(r.top4)],['games','場次',fmtGames(r.games)]].map(([key,label,value])=>'<span class="'+(key===p.sort?'emph':'')+'"><small>'+label+'</small><b>'+value+'</b></span>').join('')+'</div>'+
   '<div class="pairDo">'+(r.games<100?'<small>樣本少</small>':'')+btn('pairPivot','找轉陣','swap','',String(i))+'</div></article>';
}
function pairBest(r,all,key){
  const p=pairState, byGames=p.sort==='games';
  const label=byGames?'場次最多':key+'最高';
  const caption=p.min>1?'至少 '+fmtGames(p.min)+' 場':'不限場次';
  const raw=p.min>1&&!byGames?all.reduce((best,x)=>pairCompare(x,best,p.sort)<0?x:best,r):r;
  const note=raw[p.sort]>r[p.sort]?'<button class="pairRaw" data-do="pairAny"><b>'+(raw.games<100?'小樣本':'不限場次')+'</b> '+raw.rest.map(pairName).map(esc).join(' ＋ ')+' 的'+key+'為 '+per(raw[p.sort])+'，僅 '+fmtGames(raw.games)+' 場。<span>看所有場次</span></button>':'';
  return '<section class="pairBest"><div class="bar"><b>'+esc(r.name)+(r.rest.length===2?'再補這兩件':'最後一格補這件')+'</b><span>'+caption+' · '+label+'</span></div>'+
   '<div class="pairFinish">'+r.rest.map(pairCell).join('<i>＋</i>')+'</div>'+
   '<div class="pairScore"><b>吃雞率 '+per(r.win)+'</b><span>前四率 '+per(r.top4)+'</span><span>'+fmtGames(r.games)+' 場</span>'+(r.games<100?'<strong>小樣本，排名容易波動</strong>':'')+'<button class="toRanking" data-do="jumpFormation">看站位配裝'+icon('grid')+'</button><button class="toRanking" data-do="allBuilds">看配裝排名'+icon('down')+'</button></div>'+note+'</section>';
}
// Keep single-item observations separate from results and from board recommendations.
function pairSpecialReference(hero){
  const p=pairState, g=networkState?.gear?.[hero];
  if(!hero||!pairScopeOK(pairData)||!masterScope(g)||g.patch!==pairData.observedDuring)return '';
  const byKind=['artifact','radiant'].includes(p.filter);
  const category=p.filter==='radiant'?'金裝':'神器';
  let rows=g.rows.filter(([n])=>!isGloves(n)&&(byKind?
    itemKind(n)===p.filter&&!(SPECIAL_ITEMS[n]?.unique&&p.owned.includes(n)):
    p.owned.includes(n)&&SPECIAL_ITEMS[n])).map(([name,top4,win,games])=>({name,top4,win,games}));
  if(!rows.length)return '';
  rows.sort((a,b)=>pairCompare(a,b,p.sort));
  const all=rows.length;
  if(byKind)rows=rows.filter(r=>r.games>=p.min);
  const title=esc(hero)+' · '+(byKind?category:'已選裝備')+'單件參考';
  const list=rows.slice(0,p.limit).map(r=>'<div class="pairSoloLine">'+pairCell(r.name)+
    '<div class="pairNums">'+[['win','吃雞率',per(r.win)],['top4','前四率',per(r.top4)],['games','場次',fmtGames(r.games)]].map(([k,label,value])=>'<span class="'+(k===p.sort?'emph':'')+'"><small>'+label+'</small><b>'+value+'</b></span>').join('')+'</div>'+
    (r.games<100?'<small>樣本少</small>':'')+'</div>').join('');
  const more=rows.length>p.limit?btn('pairNext','再看 '+Math.min(10,rows.length-p.limit)+' 件','down','pairNext'):
    all>rows.length?btn('pairAny','看所有場次','chart'):'';
  return '<section class="pairSolo"><h3>'+title+'</h3><p>每列只統計這位英雄持有該件裝備的對局，另外兩格不限。'+
    (byKind?'未限定同時持有'+p.owned.map(pairName).map(esc).join('、')+'。':'')+
    (byKind&&p.owned.length===1?'點裝備可設為第二件。':'')+'</p>'+(list?'<div class="pairList">'+list+'</div>':'<p>單件樣本也未達場次門檻。</p>')+more+'</section>';
}
function pairRadiantGuide(hero){
  const p=pairState;
  if(!hero||p.filter!=='all'||!p.owned.some(n=>itemKind(n)==='radiant'))return '';
  const bases=p.owned.map(n=>SPECIAL_ITEMS[n]?.base||n);
  const match=pairRows(pairData,bases,hero,false).filter(r=>r.games>=p.min&&r.rest.every(n=>itemKind(n)==='item')).sort((a,b)=>b.games-a.games)[0];
  if(!match)return '';
  return '<div class="pairGuide"><b>補裝建議 · 參考一般版搭配</b><div class="pairFinish">'+match.rest.map(pairCell).join('<i>＋</i>')+
    '</div><p>依'+esc(hero)+'持有'+bases.map(pairName).map(esc).join('、')+'時最常見的普通成裝搭配推選。金裝組合的實際勝率未知。</p></div>';
}
function drawPairs(){
  const p=pairState, box=$('#pairResults');
  if(!box||view!=='gear')return;
  if(!p.owned.length){box.innerHTML='<div class="panel pairWait">選擇一件已持有的裝備，查看搭配排名。</div>';return}
  if(!pairScopeOK(pairData)){
    p.results=[];
    box.innerHTML=(pairFailed?empty('暫時沒有可核對的同版大師以上配裝。','pairRefresh','重試'):'<div class="panel pairWait">正在讀取 OP.GG 大師以上配裝統計…</div>')+planBlock();return;
  }
  const first=p.owned[0], single=p.owned.length===1, singleTitle=first.startsWith('@')?'徽章持有者':'單件持有者';
  const holders=single?pairHolders(first):[];
  const gloves=isGloves(first), sets=p.mode==='sets'&&!gloves;
  const locked=pairLocked();
  const combos=sets?pairRows(pairData,p.owned,locked,p.moreBadges):[];
  const pool=!sets?holders:p.filter==='all'?combos:combos.filter(r=>p.filter==='normal'?r.rest.every(n=>itemKind(n)==='item'):r.rest.some(n=>itemKind(n)===p.filter));
  const heroes=[...new Set(pool.map(r=>r.name))].sort((a,b)=>who[a].cost-who[b].cost||a.localeCompare(b,'zh-TW'));
  const prices={'$3':'前期 1～3 費','$4':'4 費以下','$5':'5 費以上'};
  const byCost=Object.hasOwn(prices,p.hero);
  const data=pool.filter(r=>byCost?(p.hero==='$5'?who[r.name].cost>=5:who[r.name].cost<=Number(p.hero[1])):!p.hero||p.hero===r.name);
  if(locked&&p.autoMin)p.min=[100,50,30,10,1].find(n=>data.some(r=>r.games>=n))||100;
  const ranked=data.filter(r=>r.games>=p.min).sort((a,b)=>pairCompare(a,b,p.sort));
  p.results=ranked;
  const criteria=[['win','吃雞率'],['top4','前四率'],['games','場次']];
  const dropdown=(id,label,options,selected)=>'<select id="'+id+'" aria-label="'+label+'">'+options.map(([v,k])=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select>';
  const time=sets||first.startsWith('@')?pairData.at:Math.max(...holders.map(h=>h.at||0),0);
  const canCompare=single&&!gloves&&holders.some(r=>!locked||r.name===locked);
  let html='<div class="bar pairSwitch">'+(gloves?'<h2>'+esc(first)+'持有者</h2>':canCompare?tabs('pairMode',[['sets','三件套搭配'],['holders',singleTitle]],p.mode):'<h2>'+(locked?p.owned.map(pairName).map(esc).join(' ＋ ')+' 的搭配':'三件套搭配')+'</h2>')+
    '<span class="pairStamp">OP.GG · 大師以上 · '+pairData.observedDuring+' · '+(time?stamp(time):'')+' '+ib('pairRefresh','重新讀取配裝統計','roll')+'</span></div>'+
    '<div class="pairFilters">'+tabs('pairSort',criteria,p.sort)+
    (locked?'':dropdown('pairHero','限定英雄',[['','所有英雄'],...Object.entries(prices),...heroes.map(n=>[n,n])],p.hero))+
    dropdown('pairMin','最低場次',[1000,500,100,50,30,10,1].map(n=>[n,n===1?'所有場次':'至少 '+fmtGames(n)+' 場']),p.min)+'</div>'+
    (sets?'<div class="pairKinds"><span>剩餘裝備</span>'+tabs('pairFilter',[['all','全部'],['normal','純一般裝'],['artifact','含神器'],['radiant','含金裝']],p.filter)+'</div>':'')+
    '<div class="bar pairCut"><span>'+ranked.length.toLocaleString('en-US')+(sets?' 組配裝':' 位持有者')+' · '+(sets?'同一名英雄穿齊三件':'另外兩格不限')+'</span>'+
    (sets?'<label><input type="checkbox" id="pairExtra" '+(p.moreBadges?'checked':'')+'> 含其他轉職</label>':'')+'</div>';
  if(pairFailed)html+='<p class="pairWarn">更新未完成，顯示上次核對的大師以上資料。</p>';
  if(!ranked.length){
    const intrinsic=p.hero&&!byCost&&p.owned.some(n=>n.startsWith('@')&&who[p.hero].traits.includes(n.slice(1)));
    let reason=data.length?'沒有達到門檻的組合。最多只有 '+fmtGames(Math.max(...data.map(r=>r.games)))+' 場。':intrinsic?'這位英雄已經有該特性，無法再戴同一枚徽章。':'大師以上樣本中沒有符合條件的配裝。';
    const help=sets&&!data.length&&p.filter!=='all'?btn('pairFilter','看全部搭配','chart','','all'):data.length?btn('pairAny','看所有場次','chart'):locked?btn('pairOpen','改選裝備','swap','',single?'0':'1'):p.hero?btn('pairFocus','查看其他英雄','users','',''):!single?btn('pairRemove','只保留第一件','minus','','1'):canCompare&&sets?btn('pairMode','看誰適合拿','users','','holders'):btn('pairOpen','改選裝備','swap','','0');
    const special=sets&&!data.length&&!intrinsic&&p.filter!=='normal'?pairSpecialReference(locked):'';
    const guide=sets&&!data.length&&!intrinsic?pairRadiantGuide(locked):'';
    if(special||guide)reason='OP.GG 大師以上暫無符合條件的三件套';
    const solo=!special&&locked&&single&&sets?holders.find(x=>x.name===locked):null;
    const note=solo?'<p>單件參考 · '+esc(locked)+'持有'+esc(pairName(first))+'，其他兩格不限。吃雞率 '+per(solo.win)+'，前四率 '+per(solo.top4)+'，共 '+fmtGames(solo.games)+' 場。'+(solo.games<100?'小樣本，僅供參考。':'')+'</p>':'';
    html+='<div class="panel pairNone"><h3>'+reason+'</h3>'+guide+note+special+help+'</div>'+planBlock();
  }else{
    const r=ranked[0], key=criteria.find(x=>x[0]===p.sort)[1];
    const stat=p.sort==='games'?fmtGames(r.games)+' 場':per(r[p.sort]);
    const label=p.owned.map(pairName).join(' ＋ ');
    const rec=r.rest?'再補 <b>'+r.rest.map(pairName).map(esc).join(' ＋ ')+'</b>':gloves?'另外兩件會隨機變動':'其他裝備不限';
    html+=locked&&sets?pairBest(r,data,key):'<section class="pairTip">'+icon('spark')+'<div><span>'+(r.games<100?'小樣本參考':'符合條件中'+key+'最高')+'</span><p>'+esc(label)+' 給 <b>'+esc(r.name)+'</b>，'+rec+'。'+key+' <strong>'+stat+'</strong></p></div></section>';
    if(locked)html+=planBlock()+'<div class="bar allBuilds" id="allBuilds"><h2>'+(sets?'配裝排名':'單件成績')+'</h2><small>大師以上 · '+pairData.observedDuring+'</small></div>';
    html+='<div class="pairList">'+ranked.slice(0,p.limit).map(pairLine).join('')+'</div>';
    if(ranked.length>p.limit)html+=btn('pairNext','再看 '+Math.min(10,ranked.length-p.limit)+' 組','down','pairNext');
  }
  html+='<p class="pairFoot">僅計 OP.GG 全球大師以上積分場。'+(sets?'只比較三件裝備完全相符的對局。一般裝與金裝分開統計，點裝備看用途。':'持有者的成績包含多種出裝，不能當成指定三件套的勝率。')+'吃雞率是拿第一名的比例，前四率是打進前四的比例。場次少、後期才拿到的裝備或高費英雄都可能讓結果偏高。</p>';
  box.innerHTML=html;
}
function pairInfo(n){
  if(!pairKnown(n))return;
  const t=n.startsWith('@')?what[n.slice(1)]:null;
  const add=pairState.owned.length===1&&!isGloves(n)&&!isGloves(pairState.owned[0])&&!(SPECIAL_ITEMS[n]?.unique&&pairState.owned[0]===n);
  const info=SPECIAL_ITEMS[n]?kindName(itemKind(n))+' · 無法用散件直接合成':t?'':RECIPES[n].parts.map(k=>gearPic(k)+gearLabel(k)).join(' ＋ ');
  pop(pairName(n),'<div class="pairExplain">'+pairPic(n)+'<div>'+(t?'<b>'+t.steps.join(' / ')+' 人啟動</b>':'<b>'+info+'</b>')+'<p>'+esc(t?t.desc:itemDetails(n).effect)+'</p></div></div><div class="actions">'+(add?btn('pairLock','設為已有第二件','lock','primary',n):'')+btn('pairQuick','只查這一件','shield','',n)+'</div>');
}
Object.assign(actions,{
  updatePairs(){
    if(view!=='gear'||pairLoading)return;
    if(pairState.owned.length&&networkState?.pairTime&&!pairScopeOK(pairData))void fetchPairs();
    else drawPairs();
  },
  gearPage:showPairs,gearFrom:n=>pairChoose([n],''),pairInfo,pairHeroPicker,
  heroEmblem:name=>pairOpen(0,name,'badge'),
  heroItem:name=>pairOpen(0,name,'item'),
  heroArtifact:name=>pairOpen(0,name,'artifact'),
  heroRadiant:name=>pairOpen(0,name,'radiant'),
  pairFilter(k){if(!['all','normal','artifact','radiant'].includes(k))return;pairState.filter=k;pairState.limit=10;drawPairs()},
  heroOwned:n=>pairChoose([n],gearView.name),
  pairSelectHero(name){
    if(pairState.example||!pairState.owned.length)pairOpen(0,name,'badge');
    else pairChoose(pairState.owned,name);
  },
  pairUnlock(){if(pairState.owned.length)pairChoose(pairState.owned,'');else go('gear')},
  pairLock:n=>pairChoose([pairState.owned[0],n]),
  pairShare:()=>copyText(location.origin+location.pathname+'#'+pairAddress(pairState.owned,pairLocked()),'配裝連結'),
  pairQuick:n=>pairChoose([n]),
  pairClear(){pairState.owned=['@保鑣'];pairState.sort='win';go('gear')},
  pairRefresh(){void fetchPairs();if(typeof readCurrent==='function')void readCurrent()},
  pairOpen:k=>pairOpen(+k),
  pairKind(k){pairState.kind=k;pairState.q='';$('#pairQ').value='';pairPickTabs();pairChooser()},
  pairPick(n){
    const {hero,items}=pairState.choosing;
    if(pairIntrinsic(hero,n))return;
    const a=[...items];a[pairState.pick]=n;pairChoose(a,hero);
  },
  pairRemove(k){const a=[...pairState.owned];a.splice(+k,1);pairChoose(a)},
  pairMode(k){pairState.mode=k;pairState.limit=10;drawPairs()},
  pairSort(k){pairState.sort=k;pairState.limit=10;drawPairs()},
  pairFocus(n){
    if(Object.hasOwn(who,n))return pairChoose(pairState.owned,n);
    pairState.hero=n;pairState.mode=isGloves(pairState.owned[0])?'holders':'sets';pairState.limit=10;drawPairs();
  },
  pairNext(){pairState.limit+=10;drawPairs()},
  allBuilds(){$('#allBuilds')?.scrollIntoView({block:'start'})},
  jumpFormation(){$('#formation-plan')?.scrollIntoView({block:'start'})},
  pairAny(){pairState.min=1;pairState.autoMin=false;pairState.limit=10;drawPairs()},
  pairPivot(i){
    const result=pairState.results[Number(i)];
    if(!result)return;
    picked=[result.name];pEmblems=[...pairState.owned,...(result.rest||[])].filter(x=>x.startsWith('@')).map(x=>x.slice(1));
    pivotStyle='全部';go('pivot');
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='pairQ'){pairState.q=e.target.value;pairChooser()}
  if(e.target.id==='pairHeroQ')pairHeroList(e.target.value);
});
document.addEventListener('change',e=>{
  const {id,value,checked}=e.target;
  if(id==='pairHero'){
    if(Object.hasOwn(who,value))return actions.pairFocus(value);
    pairState.hero=value;
  }
  else if(id==='pairMin'){pairState.min=Number(value);pairState.autoMin=false}
  else if(id==='pairExtra')pairState.moreBadges=checked;
  else return;
  pairState.limit=10;drawPairs();
});
if(view==='gear')showPairs();

