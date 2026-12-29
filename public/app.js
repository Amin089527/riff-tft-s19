
'use strict';
// The bundled catalog is for strategy and recipes only. Never use its historical
// measurements, even while waiting for the first verified Master+ response.
for(const c of COMPS){
  delete c.tier; delete c.avg; delete c.win; delete c.top4; delete c.games; delete c.source;
}
for(const g of Object.values(GEAR)){
  g.stats=[]; g.builds=[]; delete g.source;
}
const guideOrder=(a,b)=>a.rollLevel-b.rollLevel||a.level-b.level||a.name.localeCompare(b.name,'zh-TW');
COMPS.sort(guideOrder);
const $ = sel => document.querySelector(sel);
const main = $('#main'), modal = $('#modal');
const who = Object.fromEntries(CHAMPS.map(c=>[c.name,c]));
const what = Object.fromEntries(TRAITS.map(t=>[t.name,t]));
const compById = Object.fromEntries(COMPS.map(c=>[c.id,c]));
const colors = {1:'#909aaf',2:'#32b77f',3:'#439af1',4:'#b36bfc',5:'#edb357',7:'#ff7f8e'};
const glyphs = {
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  chart:'M4 19v-5m7 5V5m7 14V9M2 21h20',
  layers:'m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
  sword:'m5 5 2 6 9 9 4-4-9-9-6-2Zm8 15 7-7m-2 5 4 4M4 20l5-5m-6-2 7 7m5-11 3-3 4-2-2 5-2 2',
  hex:'m12 2 9 5v10l-9 5-9-5V7z m0 5 4 2.5v5L12 17l-4-2.5v-5z',
  calc:'M5 2h14a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM8 7h8m-8 5h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1m3.9 0h.1',
  swap:'M3 7h17l-4-4m5 14H4l4 4M4 17l3-3M20 7l-3 3',
  find:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
  save:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z',
  down:'m6 9 6 6 6-6', up:'m6 15 6-6 6 6',sort:'m8 9 4-4 4 4m-8 6 4 4 4-4',
  crown:'m2 6 5 4 5-7 5 7 5-4-3 13H5Z',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10v.4',
  close:'M6 6l12 12m0-12L6 18',plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  flash:'m14 2-11 12h8l-1 8 11-13h-8z',
  roll:'M21 11a9 9 0 0 0-15-6L3 8m0 0V3m0 5h5m-5 5a9 9 0 0 0 15 6l3-3m0 0v5m0-5h-5',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3', check:'M4 12l5 5L20 6',
  coin:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-4v8',
  target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-4 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0Zm-5 0h.1',
  tray:'M2 13l4-9h12l4 9v7H2zM2 13h6l2 3h4l2-3h6',
  copy:'M9 8h12v13H9zM15 5V3H3v12h3',
  shield:'m12 2 8 3v6q0 7-8 11-8-4-8-11V5z',
  users:'M15 21v-2a6 6 0 0 0-12 0v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-8a4 4 0 0 1 0 8m2 3q4 1 4 7',
  spark:'m11 4 2.6 7.4L21 14l-7.4 2.6L11 24l-2.6-7.4L1 14l7.4-2.6zM19 1v6m-3-3h6'
};
const icon = id => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[id]}"/></svg>`;
const esc = s => String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const short = n => ({'要不要來首安可曲':'安可','睿娜妲．格萊斯克':'睿娜妲','努努和威朗普':'努努','阿卡莉K/DA':'阿卡莉・K/DA','阿卡莉True Damage':'阿卡莉・TD'}[n]||n);
const match = (query,...args) => query.trim().toLowerCase().split(/\s+/).every(part=>args.flat().join(' ').toLowerCase().includes(part));
const champAliases = c => [c.name,short(c.name),c.en,...(c.name==='魔鬥凱薩'?['魔豆凱薩','魔斗凱薩','莫德凱撒','魔鬥凱撒']:[])];
const findChamp = (c,q) => match(q,champAliases(c),c.traits,c.role,c.spell,c.skill,c.traits.map(short),GEAR[c.name].kit.flatMap(n=>[n,gearLabel(n),RECIPES[n].en,...RECIPES[n].parts]));
const btn = (doIt,label,ico='',cl='',key='')=>`<button class="btn ${cl}" data-do="${doIt}" data-key="${esc(key)}">${ico?icon(ico):''}${label}</button>`;
const ib = (doIt,label,ico,key='',cl='')=>`<button class="iconbtn ${cl}" data-do="${doIt}" data-key="${esc(key)}" title="${esc(label)}" aria-label="${esc(label)}">${icon(ico)}</button>`;
const read = (key,otherwise)=>{try{return JSON.parse(localStorage.getItem('riff19.'+key))??otherwise}catch{return otherwise}};
function save(key,value){try{localStorage.setItem('riff19.'+key,JSON.stringify(value))}catch{}}
let timer;
function toast(message){
  clearTimeout(timer);$('#toast').textContent=message;$('#toast').classList.add('show');
  timer=setTimeout(()=>$('#toast').classList.remove('show'),2300);
}
const views = {comps:['陣容攻略','layers'],gear:['配裝查詢','shield'],augments:['增幅比較','diamond'],ladder:['特性階梯','calc'],pivot:['轉陣助手','swap'],champions:['英雄圖鑑','sword'],traits:['特性圖鑑','hex']};
const search = (id,text,value='')=>`<label class="search">${icon('find')}<input type="search" id="${id}" aria-label="${text}" placeholder="${text}" autocomplete="off" value="${esc(value)}"></label>`;
const tabs = (action,list,value)=>`<div class="tabs">${list.map(([key,title])=>`<button data-do="${action}" data-key="${key}" aria-pressed="${key===value}" class="${key===value?'on':''}">${title}</button>`).join('')}</div>`;
const empty = (text,action='clearFilter',label='清除篩選')=>`<div class="empty">${icon('tray')}<p>${text}</p>${action?btn(action,label):''}</div>`;
const portrait = (n,star=false,big=false)=>`<span class="avatar ${big?'bigavatar':''}" style="--cc:${colors[who[n].cost]}"><img src="portraits/${who[n].key}.webp" alt="${n}">${star?`<span class="crown" title="主力輸出">${icon('crown')}</span>`:''}</span>`;
const tip = n=>`${n}　${who[n].cost} 費 · ${who[n].role}\n${who[n].traits.map(short).join('、')}`;
const unit = (n,carry='',labels=true,act='champ')=>`<button class="unit" data-do="${act}" data-key="${n}" aria-label="${n}" title="${tip(n)}">${portrait(n,n===carry)}${labels?`<span class="uname">${short(n)}</span>`:''}</button>`;
const faces = (names,carry='',labels=true,style='')=>`<div class="portraits ${style}">${names.map(n=>unit(n,carry,labels)).join('')}</div>`;
const badge = c=>`<span class="guideLevel" title="${c.level} 人口成形" aria-label="${c.level} 人口成形">${c.level}</span>`;
Object.assign(glyphs,{
  note:'M9 17V5l11-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0Zm11-2a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0ZM9 9l11-2',
  wave:'M2 10v4m4-9v14m4-17v20m4-15v10m4-13v16m4-10v4',
  mic:'M8 6a4 4 0 1 1 8 0v5a4 4 0 1 1-8 0zm-4 5a8 8 0 0 0 16 0M12 19v3m-4 0h8',
  heart:'M12 21 3 12C-2 4 8-1 12 6c4-7 14-2 9 6ZM4 11h4l2-3 3 7 2-4h5',
  disk:'M22 12A10 10 0 1 0 2 12a10 10 0 1 0 20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM5.5 12q0-5 6-6.5M18.5 12q0 5-6 6.5',
  star:'m12 2 3.2 6.45 7.1 1.03-5.15 5 1.22 7.06L12 18.2l-6.37 3.34 1.22-7.06-5.15-5 7.1-1.03Z',
  diamond:'M12 2 3 9l9 13 9-13zM3 9h18M12 2 8 9l4 13 4-13z',
  armor:'m3 4 5-2q4 8 8 0l5 2-2 6 1 9-8 3-8-3 1-9zM8 11l4 3 4-3m-4 3v5'
});
const marks={'保鑣':'shield','合作':'users','K/DA':'diamond','不世之才':'star','心鋼之聲':'heart','重裝戰士':'armor','迅捷先鋒':'flash','奧術大師':'spark','R&B':'wave','電子舞曲':'wave','主唱':'mic','超流行':'star','殺五社':'sword','True Damage':'target','爵士樂':'note','叛徒':'sword','殺戮者':'sword','經紀人':'users','編舞者':'note','金曲製造機':'disk','炫技射手':'target','要不要來首安可曲':'roll','IllBeats':'disk','Ionic Spark':'flash','8-Bit':'grid','風之女神':'spark','迪斯可':'disk'};
const traitIcon = n=>TRAIT_ART[what[n]?.id]?`<img src="traits/${TRAIT_ART[what[n].id]}" alt="">`:icon(marks[n]||(what[n]?.unique?'crown':what[n]?.kind==='起源'?'note':'hex'));
const traitBtn = (n,count='')=>`<button class="tag" data-do="trait" data-key="${n}">${traitIcon(n)}${count?`<em>${count}</em>`:''}${short(n)}</button>`;
const traitPills = b=>`<div class="pills">${b.active.map(n=>traitBtn(n,b.counts[n])).join('')}</div>`;
const names = (a)=>a.map(short).join('、')||'無';
let saved=read('saved',[]), view='', opened='', filter='全部',q='',sort='rollLevel',direction=1;
let bookFilter='全部',bookQ='',bookLocked=false,bookTrait='';
const defaults=()=>({level:7,target:9,emblems:['保鑣'],include:[],exclude:[],noUnlock:false,maxCost:4,stars:{},base:2,collab:[],sona:''});
let opt=Object.assign(defaults(),read('options',{}));
let picked=read('picked',[]).filter(n=>who[n]),pEmblems=read('pEmblems',[]), pivotStyle='全部';
let boards=[],solving=false,seq=0,currentIndex=0,pickMode='',lastDialog=null;
const activePool=()=>CHAMPS.map(c=>{
  const add=[];
  if(opt.collab.includes(c.name))add.push('合作');
  if(c.name==='索娜'&&opt.sona)add.push(opt.sona);
  return add.length?{...c,traits:[...new Set([...c.traits,...add])]}:c;
});
const stars=()=>Object.fromEntries(CHAMPS.map(c=>[c.name,opt.stars[c.name]||opt.base]));
const slots=a=>a.length+Number(a.includes('巴龍納什'));
function go(v){
  if(location.hash==='#'+v)renderPage();
  else location.hash=v;
}
function renderPage(){
  let route=location.hash.slice(1).split('?')[0];
  view=Object.hasOwn(views,route)?route:'comps';
  if(modal.open)modal.close();
  document.title=views[view][0]+'｜RIFF 戰棋研究室';
  $('#nav').innerHTML=Object.entries(views).map(([k,[name,ic]])=>`<a href="#${k}" class="${view===k?'on':''}" ${view===k?'aria-current="page"':''}>${icon(ic)}${name}</a>`).join('');
  $('.quick [data-do="search"]').innerHTML=icon('find');
  $('.quick [data-do="saves"]').innerHTML=icon('save')+'<span>我的收藏</span>';
  if(view==='comps')compsPage();
  else if(view==='gear')actions.gearPage?.();
  else if(view==='augments')actions.augPage?.();
  else if(view==='ladder')ladderPage();
  else if(view==='pivot')pivotPage();
  else {bookQ='';bookLocked=false;bookFilter='全部';bookTrait='';bookPage()}
  if(view==="comps")actions.syncHeader?.();
  window.scrollTo(0,0);
}
function compsPage(){
  main.innerHTML=`<section class="hero">
  <div class="season"><b>S19</b>稜鏡巡演<span id="seasonPatch">攻略 19.2b</span></div>
  <h1>聯盟戰棋攻略</h1>
  <div class="actions">${btn('ladder','特性階梯計算機','calc','primary')}${btn('gearPage','配裝查詢','shield')}${btn('pivot','轉陣助手','swap')}</div>
  </section>
  <section id="syncSummary" aria-live="polite"></section><section id="liveRankings" hidden></section><div id="guideList"><div class="bar sectiontop"><h2 class="sectTitle">${icon('layers')}19.2b 攻略精選</h2>
  <div class="meta">點陣容看各人口站位、出裝和過渡<i></i>攻略不計勝率<button data-do="sources" aria-label="查看統計說明" title="查看統計說明">${icon('info')}</button></div></div>
  <div class="filter"><div id="compTabs"></div>${search('compQ','搜尋陣容、英雄或特性',q)}</div><div id="results"></div></div>`;
  drawRows();
}
function compMatches(c,term){
  return match(term,c.name,c.style,c.units.flatMap(n=>champAliases(who[n])),c.units.flatMap(n=>who[n].traits),c.items,c.tankItems);
}
function drawRows(){
  $('#compTabs').innerHTML=tabs('compFilter',[['全部','全部陣容'],['速 8','速 8'],['速 9','速 9'],['慢刷','慢刷陣容'],['收藏',icon('save')+'收藏']],filter);
  const show=COMPS.filter(c=>(filter==='全部'||(filter==='收藏'?saved.includes(c.id):c.style.includes(filter)))&&compMatches(c,q))
    .sort((a,b)=>direction*(sort==='rollLevel'?a.rollLevel-b.rollLevel:a[sort].localeCompare(b[sort],'zh-TW'))||guideOrder(a,b));
  const sortBtn=(k,label)=>`<button class="${sort===k?'active':''}" data-do="sort" data-key="${k}">${label}${icon(sort!==k?'sort':direction===1?'up':'down')}</button>`;
  $('#results').innerHTML=show.length?`<section class="list"><div class="gridrow listhead"><span>人口</span><span>陣容名稱</span><span>英雄組合</span>${sortBtn('carry','主力')}${sortBtn('tank','主坦')}${sortBtn('rollLevel','搜牌')}<span></span></div>
  ${show.map(c=>`<article class="entry ${opened===c.id?'open':''}" id="row-${c.id}"><div class="gridrow summary" data-do="open" data-key="${c.id}">
  ${badge(c)}<div class="compname"><button class="titlebtn" data-do="open" data-key="${c.id}" aria-expanded="${opened===c.id}">${c.name}</button>
  <div class="row"><span class="flag ${c.style.includes('慢')?'roll':''}">${icon(c.style.includes('慢')?'roll':'flash')}${c.style}</span>${c.level} 人口</div></div>
  ${faces(c.units,c.carry,true,'compact')}
  <div class="num"><small>主力</small>${short(c.carry)}</div><div class="num"><small>主坦</small>${short(c.tank)}</div><div class="num"><small>搜牌</small>${c.rollLevel} 等</div>
  <div class="row end">${ib('save',saved.includes(c.id)?'取消收藏':'收藏陣容','save',c.id,saved.includes(c.id)?'saved':'')}${ib('open',opened===c.id?'收合陣容':'查看陣容','down',c.id,'expand')}</div>
  </div>${opened===c.id?detail(c):''}</article>`).join('')}</section>`:empty(filter==='收藏'&&!saved.length?'還沒有收藏。點陣容右側的書籤即可保存。':'沒有符合條件的陣容。','clearFilter','顯示全部陣容');
}
function loadout(n,items,label){
  return `<div class="equip">${unit(n)}<div><h3>${label} · ${n}</h3><div>${items.map(i=>`<button class="item" data-do="worn" data-key="${n}|${i}" title="查看${n}的裝備與配方">${gearPic(i)}${gearLabel(i)}</button>`).join('')}</div></div></div>`;
}
function detail(c){
  const b=countBoard(c.units,CHAMPS,TRAITS,[],{});
  const locked=c.units.filter(n=>who[n].unlock);
  return `<div class="detail">${formationBlock('guide',c,c.carry)}<div class="detailgrid">
  <section><div class="bar"><h3>成形重點</h3><small>${c.level} 人口 · 以二星估算</small></div>
  <p class="note">${c.position}</p><div class="sep"></div>${traitPills(b)}
  <div style="margin-top:18px">${loadout(c.carry,c.items,'主輸出')}${loadout(c.tank,c.tankItems,'前排')}</div>
  </section>
  <section><div class="stages">${[c.early,c.mid,c.units].map((line,i)=>`<div class="stage"><h3>${['前期開局','中期過渡','後期成形'][i]} · ${slots(line)} 人口</h3>${faces(line,c.carry,false)}<p class="note">${c.plan[i]}</p></div>`).join('')}</div>
  <div class="suggest"><b>轉陣時機</b>${c.pivot}</div>
  ${locked.length?`<details><summary>解鎖條件 · ${names(locked)}</summary>${lockNotes(locked)}</details>`:''}
  </section></div>
  <div class="bar"><div class="actions">${btn('transfer','用這套找轉陣','swap','primary',c.id)}${btn('toLadder','帶入特性階梯','calc','',c.id)}${btn('copyComp','複製陣容文字','copy','',c.id)}</div>
  <div class="meta">19.2b 攻略建議 · 點英雄查看大師以上裝備統計</div></div></div>`;
}
function lockNotes(arr){
  return arr.filter(n=>who[n].unlock).map(n=>`<p class="note"><button class="link" data-do="champ" data-key="${n}">${n}</button>　${who[n].unlock}</p>`).join('');
}
function jumpComp(id){
  if(typeof liveMode!=='undefined')liveMode='manual';q='';filter='全部';opened=id;
  history.replaceState(null,'','#comps');renderPage();
  $('#row-'+id)?.scrollIntoView({block:'start'});
}
function pageHead(title,desc,extra=''){
  return `<div class="pageIntro"><div><h1>${title}</h1><p>${desc}</p></div>${extra}</div>`;
}
function bookPage(){
  const champs=view==='champions';
  main.innerHTML=pageHead(champs?'英雄圖鑑':'特性圖鑑',champs?'點英雄查成裝、神器、金裝的勝率與搭配，或看技能和解鎖條件。':'查看啟動門檻與成員，點選特性即可帶入配陣。',`<span class="count">S19　·　19.2b</span>`)+`<div class="filter"><div id="bookTabs"></div>${search('bookQ',champs?'搜尋英雄、裝備或特性':'搜尋特性或成員',bookQ)}</div><div class="bar booktools" id="bookTools"></div><div id="bookResults"></div>`;
  drawBook();
}
function drawBook(){
  const champs=view==='champions';
  const filters=champs?['全部',1,2,3,4,5,7]:['全部','起源','職業','唯一'];
  $('#bookTabs').innerHTML=tabs('bookFilter',filters.map(k=>[String(k),typeof k==='number'?k+' 費':k]),bookFilter);
  let results;
  if(champs){
    results=CHAMPS.filter(c=>(bookFilter==='全部'||c.cost===+bookFilter)&&(!bookLocked||c.unlock)&&(!bookTrait||c.traits.includes(bookTrait))&&findChamp(c,bookQ));
    $('#bookTools').innerHTML=`<div class="row"><select id="bookTrait" aria-label="依特性篩選"><option value="">所有特性</option>${TRAITS.map(t=>`<option value="${t.name}" ${bookTrait===t.name?'selected':''}>${short(t.name)}</option>`).join('')}</select><label class="tick"><input id="bookLocked" type="checkbox" ${bookLocked?'checked':''}>需要解鎖</label></div><small>${results.length} 位英雄</small>`;
    $('#bookResults').innerHTML=results.length?`<div class="tiles">${results.map(c=>`<button class="tile" data-do="champ" data-key="${c.name}">${portrait(c.name)}<span><strong>${c.name}</strong> ${c.unlock?`<span class="mutedlock">${icon('lock')}</span>`:''}<span class="muted"><span class="cost" style="--cc:${colors[c.cost]}">${icon('coin')} ${c.cost}</span>　${c.role}</span><span class="muted">${names(c.traits)}</span><span class="quickKit">${GEAR[c.name].kit.slice(0,3).map(gearPic).join('')}</span></span></button>`).join('')}</div>`:empty('找不到相符的英雄。');
  }else{
    results=TRAITS.filter(t=>(bookFilter==='全部'||t.kind===bookFilter)&&match(bookQ,t.name,t.id,t.desc,members(t.name),t.name==='硬地音樂'?'閃耀新星 超級巨星':''));
    $('#bookTools').innerHTML=`<small>${results.length} 項特性</small><small>唯一特性不計入特性階梯</small>`;
    $('#bookResults').innerHTML=results.length?`<div class="traitgrid">${results.map(t=>`<article class="traitcard">
    <div class="bar"><button class="traittitle" data-do="trait" data-key="${t.name}"><span class="tmark">${traitIcon(t.name)}</span>${short(t.name)}</button><small>${t.kind}</small></div><div class="steps">${t.steps.join('　/　')}${t.name==='K/DA'?' ★':''}</div>
    <p class="note">${t.desc}</p>${faces(members(t.name),'',false)}<button class="link" data-do="trait" data-key="${t.name}">查看特性與陣容</button></article>`).join('')}</div>`:empty('找不到相符的特性。');
  }
}
const members = n=>activePool().filter(c=>c.traits.includes(n)).map(c=>c.name);


const rewards={2:'1 金＋重鑄器',3:'3 金',4:'5 金',5:'隨機組件',6:'7 金或兩張三費卡（各 50%）',7:'2 金＋組件鐵砧',8:'兩個組件（57%）或完整道具鐵砧（43%）',9:'10 金＋兩張五費卡＋幸運道具寶箱',13:'15 金＋聖光竊賊手套＋移除器＋英雄複製裝置',14:'10 金＋傑作升級道具'};
function ladderPage(){
  main.innerHTML=pageHead('特性階梯計算機','選擇人口和徽章，鎖定手上的英雄，試算能開出的非唯一特性。',btn('reward','各階獎勵','layers'))+
    `<div class="split"><section class="panel" id="inputs"></section><section id="output" aria-live="polite"></section></div>`;
  updateLadder();
}
function pills(list,action,isEmblem=false){
  return list.map((name,i)=>`<button class="tag" title="移除${name}" data-do="${action}" data-key="${i}">${isEmblem?traitIcon(name):portrait(name)}${short(name)}${icon('close')}</button>`).join('');
}
function pickLine(label,mode,arr,emblem=false){
  return `<div class="field"><div class="bar"><h3>${label}</h3><small>${arr.length}${emblem?' 枚':' 位'}</small></div><div class="pills">${pills(arr,'del-'+mode,emblem)}<button class="chip add" data-do="pick" data-key="${mode}">${icon('plus')}${emblem?'選擇徽章':'選擇英雄'}</button></div></div>`;
}
function selectBox(id,values,value,label=''){
  return `<select id="${id}" aria-label="${label}">${values.map(([k,v])=>`<option value="${k}" ${k==value?'selected':''}>${v}</option>`).join('')}</select>`;
}
function errors(){
  if(slots(opt.include)>opt.level)return `已鎖定 ${slots(opt.include)} 人口，請提高人口或移除部分英雄。`;
  const over=opt.include.filter(n=>who[n].cost>opt.maxCost);
  if(over.length)return `${names(over)} 超過費用上限，請調高費用或解除鎖定。`;
  const locked=opt.include.filter(n=>who[n].unlock&&opt.noUnlock);
  if(locked.length)return `${names(locked)} 需要解鎖，請取消「只用免解鎖英雄」。`;
  const gated=opt.include.filter(n=>who[n].minLevel>opt.level);
  if(gated.length)return `${names(gated)} 還未達解鎖等級，請提高人口。`;
  if(opt.include.filter(n=>n.startsWith('阿卡莉')).length>1)return '兩種阿卡莉無法同場，請保留其中一種。';
  return '';
}
function updateLadder(){
  const more=$('#more')?.open;
  $('#inputs').innerHTML=`<div class="bar"><h2>配陣條件</h2><button class="link" data-do="reset">${icon('roll')}重設</button></div>
  <div class="field"><h3>上場人口</h3><div class="levelpick">${[3,4,5,6,7,8,9,10].map(l=>`<button class="${l===opt.level?'on':''}" data-do="level" data-key="${l}">${l}</button>`).join('')}</div></div>
  <div class="row flex2"><label>階梯目標${selectBox('target',[[0,'最多特性'],...Object.keys(rewards).map(i=>[i,i+' 種特性'])],opt.target,'階梯目標')}</label><label>費用上限${selectBox('maxCost',[[1,'1 費'],[2,'2 費以下'],[3,'3 費以下'],[4,'4 費以下'],[5,'5 費以下'],[7,'不限費用']],opt.maxCost,'費用上限')}</label></div>
  ${pickLine('持有徽章','emblems',opt.emblems,true)}
  ${pickLine('鎖定上場','include',opt.include)}
  ${pickLine('排除英雄','exclude',opt.exclude)}
  <label class="tick"><input type="checkbox" id="noUnlock" ${opt.noUnlock?'checked':''}>只用免解鎖英雄</label>
  <details id="more" ${more?'open':''}><summary>星等與本局特殊條件</summary>
  <div class="bar"><span class="note">K/DA 預設星等</span>${selectBox('base',[[1,'一星'],[2,'二星'],[3,'三星']],opt.base,'預設星等')}</div>
  <div class="bar" style="margin-top:14px"><span class="note">索娜加入樂團</span>${selectBox('sona',[['','未指定'],...['K/DA','True Damage','心鋼之聲','殺五社','Ionic Spark'].map(n=>[n,n])],opt.sona,'索娜加入樂團')}</div>
  ${pickLine('本局合作英雄','collab',opt.collab)}
  <p class="small">合作成員依對局而變。選定後會加上合作特性。可在結果內調整每位 K/DA 英雄的星等。</p>
  </details>${btn('solve','計算特性組合','calc','primary full')}
  <button class="link example" data-do="example">載入保鑣轉職範例</button>`;
  save('options',opt);
  const error=errors(),turn=++seq;
  boards=[];currentIndex=0;
  if(error){$('#output').innerHTML=empty(error,'reset','重設條件');return}
  $('#output').innerHTML='<div class="empty"><p>正在計算可行組合…</p></div>';
  setTimeout(()=>{
    if(turn!==seq||view!=='ladder')return;
    const pool=activePool(),s=stars();
    boards=solveBoards(pool,TRAITS,{...opt,stars:s});
    if(opt.level===7&&opt.emblems.length===1&&opt.emblems[0]==='保鑣'&&opt.maxCost>=4&&(!opt.target||opt.target===9)){
      const extra=[['莉莉亞','妮可','希格斯','路西恩','巴德','梅爾','亞盧妮'],['莉莉亞','妮可','希格斯','路西恩','崔絲塔娜','巴德','亞盧妮'],['妮可','希格斯','伊澤瑞爾','賈克斯','古拉格斯','艾克','梅爾']];
      for(const units of extra){
        const test=countBoard(units,pool,TRAITS,opt.emblems,s);
        if(test.active.length<9||!opt.include.every(n=>units.includes(n))||units.some(n=>opt.exclude.includes(n)||(opt.noUnlock&&who[n].unlock)))continue;
        if(boards.some(b=>b.units.every(n=>units.includes(n))))continue;
        boards.splice(Math.min(2,boards.length),0,{units,...test});
      }
    }
    drawSolution();
  },15);
}
function buildStages(b,pool){
  const steps=[];let lineup=[...b.units];
  while(slots(lineup)>=3){
    const stats=countBoard(lineup,pool,TRAITS,opt.emblems,stars());
    steps.unshift({lineup,stats});
    const choices=lineup.map(n=>{
      const next=lineup.filter(x=>x!==n), info=countBoard(next,pool,TRAITS,opt.emblems,stars());
      const late=next.reduce((sum,x)=>sum+Number(who[x].minLevel>slots(next))*100+Number((slots(next)<5&&who[x].cost>=4)||(slots(next)<7&&who[x].cost>=5))*20,0);
      return {next,score:info.active.length*10-info.cost-late+Number(!!who[n].unlock)*1.2};
    });
    lineup=choices.sort((a,b)=>b.score-a.score)[0].next;
  }
  return steps.map(({lineup,stats},i)=>{
    const inc=lineup.filter(n=>!steps[i-1]?.lineup.includes(n));
    return `<div class="route"><strong>${stats.slots} 人</strong><span>${i?'＋ ':''}${names(inc)}</span><b>${stats.active.length} 特性</b></div>`;
  }).join('');
}
function drawSolution(){
  const b=boards[currentIndex],out=$('#output');
  if(!b){out.innerHTML=empty('目前條件找不到完整陣容。可提高費用上限或減少排除英雄。','reset','清空條件');return}
  const hit=b.active.length>=opt.target;
  let worn=Object.entries(b.holders).flatMap(([t,arr])=>arr.map(n=>`${short(t)}徽章給 <b>${short(n)}</b>`));
  let kd=b.units.filter(n=>activePool().find(c=>c.name===n).traits.includes('K/DA')||b.holders['K/DA']?.includes(n));
  let top=Object.keys(rewards).map(Number).filter(n=>n<=b.active.length).pop();
  let locks=b.units.filter(n=>who[n].unlock);
  out.innerHTML=`<div class="panel">
   <div class="bar"><div class="row"><h2>配陣結果</h2><span class="flag ${hit?'roll':''}">${opt.target?(hit?'已達標':`還差 ${opt.target-b.active.length} 種`):'最多特性試算'}</span></div>${ib('copyBoard','複製陣容文字','copy')}</div>
   <div class="lineStats"><strong>${b.active.length}<small> 種特性</small></strong><span>${b.slots} 人口　·　${b.cost} 金　·　${locks.length} 位需解鎖</span></div>
   <div class="squad">${faces(b.units)}</div>
   ${worn.length||opt.emblems.length?`<div class="holder">${icon('shield')}<span>${worn.join('，')}${worn.length<opt.emblems.length?'　有徽章無法裝備，已從計算扣除。':''}</span></div>`:''}
   ${kd.length?`<div class="starRow"><small>K/DA 星等</small>${kd.map(n=>`<button class="tag" data-do="star" data-key="${n}" title="點擊切換一至三星">${short(n)} <strong>${stars()[n]} ★</strong></button>`).join('')}<small>合計 ${b.counts['K/DA']} ★</small></div>`:''}
   ${traitPills(b)}
   ${top?`<div class="suggest"><b>第 ${top} 階獎勵</b>${rewards[top]}${b.active.length>=9&&b.active.length<13?'。下一個獎勵在 13 階。':''}</div>`:''}
   <div class="actions">${btn('pivotBoard','用這套找轉陣','swap','primary')}${btn('lockBoard','鎖定這套英雄','lock')}${opt.emblems.length?btn('gearFrom','查'+short(opt.emblems[0])+'轉職配裝','shield','','@'+opt.emblems[0]):''}</div>
   <details open><summary>逐級上場順序</summary>${buildStages(b,activePool())}<p class="small">按這套名單由少到多試算。每一階都要打玩家回合，尚未解鎖的英雄可先用同特性棋子過渡。</p></details>
   ${locks.length?`<details open><summary>先解鎖 ${locks.length} 位英雄</summary>${lockNotes(locks)}</details>`:''}
   <details><summary>如何計算</summary><p class="note">每種已啟動的非唯一特性只算一次。K/DA 依星等合計，心鋼之聲與 R&B 一人即可啟動。上場順序以最終可戴徽章的隊員為候選，換人時請檢查徽章。採限量搜尋，優先找能達標且費用低的方案，未達標時可放寬條件再試。</p></details>
   </div>${boards.length>1?`<h3 class="subhead">其他組合 <span class="small">點選切換</span></h3><div class="alternatives">${boards.map((other,i)=>`<button class="alt ${currentIndex===i?'on':''}" data-do="choose" data-key="${i}"><span>${other.active.length} 特性<br><small>${other.cost} 金</small></span><span class="mini">${other.units.map(n=>portrait(n)).join('')}</span></button>`).join('')}</div>`:''}`;
}
function pivotPage(){
  main.innerHTML=pageHead('轉陣助手','選出目前場上的英雄與徽章，對照成形陣容，找出可保留、需要補進和能換下的棋子。',btn('resetPivot','清空棋盤','roll'))+
  `<div class="panel" id="pivotControls"></div><div class="bar sectiontop"><h2>轉陣建議</h2><div id="pivotTabs"></div></div><div id="matches"></div>`;
  drawPivot();
}
function drawPivot(){
  save('picked',picked);save('pEmblems',pEmblems);
  const current=countBoard(picked,activePool(),TRAITS,pEmblems,stars());
  $('#pivotControls').innerHTML=`<div class="bar"><h3>目前陣容　<span class="count">${slots(picked)} / 10 人口</span></h3><div class="row"><button class="link" data-do="useExample">載入保鑣轉職範例</button></div></div>
    <div class="pills rosterLine">${pills(picked,'del-picked')}<button class="chip add" data-do="pick" data-key="picked">${icon('plus')}加入英雄</button></div>
    <div class="pills rosterLine">${pills(pEmblems,'del-pEmblems',true)}<button class="chip add" data-do="pick" data-key="pEmblems">${icon('plus')}加入徽章</button></div>
    ${picked.length?`<div class="sep"></div><div class="row wraprow"><span class="small">已啟動 ${current.active.length} 種</span>${traitPills(current)}</div>`:''}`;
  $('#pivotTabs').innerHTML=tabs('pivotFilter',['全部','速 8','速 9','慢刷'].map(s=>[s,s]),pivotStyle);
  if(!picked.length&&!pEmblems.length){$('#matches').innerHTML=empty('加入至少一位英雄或一枚徽章，就能比較轉陣路線。','useExample','試算保鑣轉職');return}
  const matches=COMPS.filter(c=>(pivotStyle==='全部'||c.style.includes(pivotStyle))).map(c=>{
    const keep=c.units.filter(n=>picked.includes(n)), need=c.units.filter(n=>!picked.includes(n)),drop=picked.filter(n=>!c.units.includes(n));
    const pool=activePool(), order=[...c.units].sort((a,b)=>Number([c.tank,c.carry].includes(a))-Number([c.tank,c.carry].includes(b))||who[a].range-who[b].range);
    const bare=countBoard(order,pool,TRAITS,[],stars()), worn=countBoard(order,pool,TRAITS,pEmblems,stars());
    const options=[...new Set(pEmblems)].map(t=>{
      const before=bare.counts[t]||0, after=worn.counts[t]||0;
      const step=what[t].steps.filter(s=>s>before&&s<=after).pop();
      const recipients=worn.holders[t]||[];
      const hint=recipients.length?'給'+names(recipients):'無可用角色';
      const swap=recipients.some(n=>n===c.tank||n===c.carry)?'，需留裝備格':'';
      return {name:t, step, text:short(t)+'徽章'+hint+'（'+before+' → '+after+(t==='K/DA'?' ★':'')+'，'+(step?'達到 '+step+' 階門檻':'未跨門檻')+swap+'）'};
    });
    const useful=options.filter(o=>o.step).map(o=>o.name);
    const emblemText=options.map(o=>o.text).join('、');
    const linked=keep.length*4+useful.length*3+Number(keep.includes(c.carry))*1.5+Number(keep.includes(c.tank))+Number(c.id==='ahri-bodyguard'&&useful.includes('保鑣'))+.35*c.mid.filter(n=>picked.includes(n)).length;
    return {c,keep,need,drop,emblemText,linked};
  }).sort((a,b)=>b.linked-a.linked||guideOrder(a.c,b.c));
  $('#matches').innerHTML=`<p class="note" style="margin-bottom:14px">優先保留現有英雄，再看主力、前排及徽章能否開出下一階。${matches[0]?.linked===0?'目前沒有直接重疊的陣容，先列出較早搜牌的打法。':''}</p>`+matches.slice(0,5).map(({c,keep,need,drop,emblemText})=>{
    const priorities=[...new Set([c.carry,c.tank,...c.mid,...c.units])].filter(n=>need.includes(n));
    return `<article class="panel transition"><div class="bar"><div class="row">${badge(c)}<h3>${c.name}</h3><span class="flag">${c.style}</span></div><small>保留 ${keep.length} 位 · ${c.level} 人口成形</small></div>
    <div class="swapgrid">${[['保留',keep,'pos'],['補進',priorities,''],['換下',drop,'neg']].map(([label,arr,cl])=>`<div class="swapline"><b>${label}</b><div class="pills">${arr.map(n=>`<button class="tag ${cl}" data-do="champ" data-key="${n}">${portrait(n)}${short(n)}</button>`).join('')||'<small>無</small>'}</div></div>`).join('')}</div>
    ${emblemText?`<p class="note">${emblemText}</p>`:''}
    <div class="suggest"><b>${priorities.length?'優先找 '+names(priorities.slice(0,2)):'已湊齊名單'}</b>${c.pivot}</div>
    <div class="actions">${btn('jump','查看完整營運與站位','layers','',c.id)}${btn('transfer','套用成形名單','check','',c.id)}</div></article>`;
  }).join('');
}


function pop(title,body,top=''){
  modal.innerHTML=`<div class="bar dhead"><h2>${title}</h2>${ib('close','關閉','close')}</div><div class="dbody">${top}${body}</div>`;
  if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function compLinks(arr){
  return arr.map(c=>`<button class="searchresult" data-do="jump" data-key="${c.id}">${badge(c)}${c.name}<small>${c.style} · ${c.level} 人口</small></button>`).join('');
}

let gearView=null;
const gearLabel=n=>n==='Ionic Spark'?'離子火花':n;
const gearKinds=['item','artifact','radiant'];
function gearPic(n){
  if(Object.hasOwn(SPECIAL_ITEMS,n)){
    const {kind,id}=SPECIAL_ITEMS[n],label=esc(kindName(kind)+' · '+gearLabel(n));
    return `<img class="gpic gear-${kind}" referrerpolicy="no-referrer" src="https://c-tft-api.op.gg/img/set/19/tft-item/${encodeURIComponent(id)}.png" alt="${label}" title="${label}">`;
  }
  return `<img class="gpic" src="items/${ITEM_ART[n]}" alt="" title="${esc(gearLabel(n))}">`;
}
const per=x=>Number.isFinite(x)?x.toFixed(1)+'%':'—';
const fmtGames=x=>Number.isSafeInteger(x)?x.toLocaleString('en-US'):'—';
const gearData=(g,n)=>g.stats.find(r=>r[0]===n);
const gearAction=(name,action,extra='')=>`<button class="gchoice ${extra}" data-do="${action}" data-key="${esc(name)}" aria-pressed="${(action==='gearExpand'?gearView.expanded:gearView.item)===name}">${gearPic(name)}${esc(gearLabel(name))}</button>`;
function gearCard(n,i,g){
  const d=gearData(g,n);
  return `<button class="kitCard" data-do="gearItem" data-key="${esc(n)}" aria-pressed="${n===gearView.item}">
    <span class="kitRank">${['優先做','第二件','彈性位'][i]}</span>
    ${gearPic(n)}<b>${gearLabel(n)}</b>
    <span class="kitPct">${Number.isFinite(d?.[2])?'吃雞率 '+per(d[2]):Number.isFinite(d?.[1])?'前四率 '+per(d[1]):'查看配方'}</span></button>`;
}
function ownedAction(n,action='heroOwned',key=n){
  const label=esc(gearLabel(n));
  return btn(action,isGloves(n)?'查'+label+'的持有者成績':'已有'+label+'，查另外兩件','shield','gearFrom',key);
}
function recipe(n,g,fromRates=false){
  const r=itemDetails(n),d=gearData(g,n),special=itemKind(n)!=='item';
  const note=special
    ?`<p class="specialNote"><b>${kindName(r.kind)}</b> · 無法用散件直接合成。${r.base?'對應的普通裝備為'+esc(gearLabel(r.base))+'。':''}</p>`
    :`<div class="pair">${r.parts.map(p=>`<span>${gearPic(p)}${p}</span>`).join('<i>＋</i>')}</div>`;
  return `<section class="recipe"><div class="recipeHead">${gearPic(n)}<div><b>${esc(gearLabel(n))}</b><small>${esc(r.en)}</small></div></div>
    ${note}
    <p>${esc(r.effect)}</p>
    ${d?`<small>大師以上 · 單件統計${d[3]<100?' · 小樣本，僅供參考':''}</small><div class="itemStats"><span>前四率<b>${per(d[1])}</b></span><span>吃雞率<b>${per(d[2])}</b></span><span>場次<b>${fmtGames(d[3])}</b></span></div>`:'<small>這位英雄暫無此裝備的大師以上場次。</small>'}
    ${fromRates?ownedAction(n):''}
  </section>`;
}
function gearBuilds(g){
  if(!g.builds?.length)return '';
  const builds=g.builds.filter(b=>!b.items.some(isGloves)).slice(0,2);
  if(!builds.length)return '';
  const imported=b=>`台北時間 ${stamp(b.at)} 取得`;
  const sharedTime=builds.every(b=>b.at===builds[0].at);
  return `<section class="gearBuilds" aria-label="三件套實戰統計">
    <div class="buildTitle"><b>三件套實戰統計</b><small>大師以上</small></div>
    ${builds.map((b,i)=>`<div class="buildRow">
      <div class="buildNumbers"><strong>組合 ${i+1}</strong><span>前四率 <b>${per(b.top4)}</b></span><span>吃雞率 <b>${per(b.win)}</b></span><span>${fmtGames(b.games)} 場</span></div>
      <div class="buildItems">${b.items.map(n=>gearAction(n,'gearItem')).join('')}</div>
      ${sharedTime?'':`<small>${imported(b)}</small>`}
    </div>`).join('')}
    <small>只計同時持有這三件裝備的對局。「—」表示沒有該項資料。${sharedTime?imported(builds[0]):''}</small>
  </section>`;
}
function gearAdvice(c,g){
  const alt=g.kit.slice(3);
  const playing=COMPS.filter(x=>[x.tank,x.carry].includes(c.name)).map(x=>[x,x.carry===c.name?x.items:x.tankItems]).filter(([x,items])=>items.some(n=>!g.kit.slice(0,3).includes(n)));
  return `<div class="kitGrid">${g.kit.slice(0,3).map((n,i)=>gearCard(n,i,g)).join('')}</div>
    <p class="planWhy">${g.tip}</p>
    <div class="optionsG"><b>缺裝可換</b>${alt.map(n=>gearAction(n,'gearItem')).join('')}</div>
    ${playing.map(([x,items])=>`<div class="optionsG"><b>${x.name}</b>${items.map(n=>gearAction(n,'gearItem')).join('')}</div>`).join('')}
    <small class="kitHelp">點裝備看用途與配方。出裝順序是攻略建議，有徽章時先留一格。</small>
    ${gearBuilds(g)}
    ${recipe(gearView.item,g)}
    ${ownedAction(gearView.item)}
    <button class="link statLink" data-do="gearTab" data-key="rates">${icon('chart')} ${g.stats.length?'比較 '+g.stats.length+' 件裝備的大師以上成績':'依手上的散件查合成配方'}</button>`;
}
function gearRanking(g){
  const {part,kind}=gearView;
  const ordinary=kind==='item';
  const matches=n=>itemKind(n)===kind&&(!ordinary||!part||RECIPES[n].parts.includes(part));
  const matching=g.stats.filter(r=>matches(r[0]));
  const enough=matching.filter(r=>r[3]>=100);
  const list=gearView.allSamples||!enough.length?matching:enough;
  const sampleButton=enough.length&&enough.length<matching.length
    ?`<button class="link" data-do="gearSamples" aria-pressed="${!!gearView.allSamples}">${gearView.allSamples?'只看至少 100 場':'另看 '+(matching.length-enough.length)+' 件小樣本裝備'}</button>`:'';
  const choices=[1,2,3].filter(k=>list.some(r=>Number.isFinite(r[k])));
  const sort=choices.includes(gearView.sort)?gearView.sort:choices[0];
  if(sort)list.sort((a,b)=>(b[sort]??-1)-(a[sort]??-1)||b[3]-a[3]);
  const comparable=list.filter(r=>Number.isFinite(r[sort]));
  const best=comparable[0];
  const labels=['','前四率','吃雞率','場次'];
  const categories=`<div class="gearKinds">${tabs('gearKind',gearKinds.map(k=>[k,kindName(k)]),kind)}</div>`;
  const filters=categories+(ordinary?`<div class="bar kitBar"><b>我手上有</b><button class="link" data-do="gearPart" data-key="">不限散件</button></div>
   <div class="componentFilter">${PARTS.map(n=>`<button title="${n}" aria-label="${n}" aria-pressed="${n===part}" data-do="gearPart" data-key="${n}">${gearPic(n)}<span>${({'女神之淚':'水滴','巨型魔棒':'魔棒','鎖子甲':'鎖甲','負極斗篷':'斗篷','暴風之劍':'大劍','反曲弓':'弓','格鬥手套':'手套','巨人腰帶':'腰帶'})[n]}</span></button>`).join('')}</div>`:
    `<p class="kitHelp">只比較${kindName(kind)}。點裝備能看用途，或選為手上已有的裝備。</p>`);
  if(!best){
    const items=Object.keys(ordinary?RECIPES:SPECIAL_ITEMS).filter(matches);
    return filters+`<p class="rankLead">這位英雄暫無符合條件的大師以上統計。${ordinary?'點選下方裝備查看合成配方。':'可先查看裝備用途，或查配裝組合。'}</p>
      <div class="optionsG">${items.map(n=>gearAction(n,'gearExpand')).join('')}</div>
      ${items.includes(gearView.expanded)?recipe(gearView.expanded,g,true):''}`;
  }
  const metric=sort===3?fmtGames(best[3])+' 場':per(best[sort]);
  const threshold=!enough.length?'符合條件的裝備都少於 100 場，僅供參考':gearView.allSamples?'不限場次':'每件至少 100 場';
  return filters+`<div class="bar"><small>大師以上 · ${threshold}</small>${sampleButton}</div>
   <p class="rankLead">${comparable.length>1?`在 ${comparable.length} 件可比較的裝備中，<b>${esc(gearLabel(best[0]))}</b>的${labels[sort]}最高，為 ${metric}。`:`只有 <b>${esc(gearLabel(best[0]))}</b> 有${labels[sort]}資料（${metric}）。`}${best[3]<100?'這件只有 '+fmtGames(best[3])+' 場，排名容易波動。':''}</p>
   <small>點欄名由高到低排序，點裝備查看${ordinary?'配方與效果':'用途與搭配'}。「—」表示沒有該項資料，不列入該欄比較。</small>
   <div class="rateTable"><div class="rateRow rateHead"><b>裝備</b>${[1,2,3].map(k=>`<button data-do="gearSort" data-key="${k}" aria-pressed="${k===sort}" ${choices.includes(k)?'':'disabled'}>${labels[k]}${k===sort?icon('down'):''}</button>`).join('')}</div>
   ${list.map(([n,t,w,num])=>`<button data-do="gearExpand" data-key="${esc(n)}" aria-expanded="${n===gearView.expanded}" class="rateRow gearLine"><span>${gearPic(n)}${esc(gearLabel(n))}</span><b>${per(t)}</b><span>${per(w)}</span><span>${fmtGames(num)}</span></button>${n===gearView.expanded?recipe(n,g,true):''}`).join('')}</div>`;
}
function gearBody(){
  const {name,tab}=gearView;
  const c=who[name],g=GEAR[name],links=COMPS.filter(x=>x.units.includes(name));
  const content=tab==='skills'?`<div class="stats"><div><small>一星生命</small><b>${c.hp}</b></div><div><small>初始 / 最大魔力</small><b>${c.mana}</b></div><div><small>攻擊距離</small><b>${c.range} 格</b></div></div>
    <h3>技能　<span class="count">${esc(c.spell)}</span></h3><p>${c.skill}</p>
    ${c.unlock?`<div class="suggest"><b>${icon('lock')} 解鎖條件</b>${c.unlock}</div>`:'<p class="note" style="margin-top:14px">一般商店英雄，無須解鎖。</p>'}`
    :(tab==='rates'?gearRanking(g):gearAdvice(c,g))+`<div class="gearNotes">${g.stats.length&&typeof gearVersion==='function'?esc(gearVersion(name))+'<br>':''}單件統計只看大師以上場次，其他兩格不限。一般成裝、神器與金裝各自統計。成績也受星等、陣容及取得裝備時間影響。「—」表示缺少該項資料。</div>`;
  return `<div class="gTabs">${tabs('gearTab',[['kit','出裝建議'],['rates','勝率比較'],['skills','技能與解鎖']],tab)}</div>${content}
    <div class="actions">${btn('lockOne','加入特性階梯','plus','primary',name)}${btn('pickOne','加入轉陣助手','swap','',name)}</div>
    ${links.length?`<h3>適用陣容</h3>${compLinks(links)}`:''}`;
}
function gearRefresh(){ $('#gearPanel').innerHTML=gearBody() }
function champion(n,focus){
  const c=who[n],g=GEAR[n];
  const item=focus&&(Object.hasOwn(RECIPES,focus)||Object.hasOwn(SPECIAL_ITEMS,focus))?focus:g.kit[0];
  gearView={name:n,item,kind:itemKind(item),tab:'kit',sort:2,part:'',expanded:'',allSamples:false};
  pop('英雄詳情',`<div class="row">${portrait(n,false,true)}<div><h2>${n}</h2><div class="muted">${c.en}</div><span class="cost" style="--cc:${colors[c.cost]}">${icon('coin')} ${c.cost} 費</span>　${c.role}</div></div>
    <div class="pills" style="margin-top:12px">${c.traits.map(t=>traitBtn(t)).join('')}</div>
    <section class="heroGear">
      <div><b>我有的裝備</b><small>選一件，查${esc(short(n))}的另外兩件裝備與過渡陣容</small></div>
      ${btn('heroEmblem','選轉職徽章','shield','primary',n)}
      ${btn('heroItem','選一般成裝','sword','',n)}
      ${btn('heroArtifact','選神器','spark','',n)}
      ${btn('heroRadiant','選金裝','crown','',n)}
      ${btn('augHero','比較增幅','diamond','',n)}
    </section>
    <div id="gearPanel">${gearBody()}</div>`);
}

function traitDetail(n){
  const t=what[n];const related=COMPS.filter(c=>countBoard(c.units,CHAMPS,TRAITS).active.includes(n)||(t.unique&&c.units.some(n=>who[n].traits.includes(n))));
  pop('特性詳情',`<div class="row"><span class="tmark">${traitIcon(n)}</span><div><h2>${n}</h2><small>${t.kind}特性 · ${t.unique?'不計入階梯':'可計入階梯'}</small></div></div>
  <h3>啟動門檻 ${n==='K/DA'?'· 合計星等':''}</h3><div class="pills">${t.steps.map(k=>`<span class="tag">${k}${n==='K/DA'?' ★':''}</span>`).join('')}</div>
  <p style="margin-top:14px">${t.desc}</p><h3>所屬英雄</h3>${faces(members(n))}
  ${t.emblem?'<div class="actions">'+btn('addEmblem','帶入'+short(n)+'徽章試算','calc','primary',n)+btn('gearFrom','查轉職配裝','shield','','@'+n)+'</div>':''}
  ${n==='合作'?btn('ladder','設定本局合作英雄','calc','primary'):''}
  ${related.length?`<h3>相關陣容</h3>${compLinks(related)}`:''}`);
}
function globalSearch(){
  pop('全站搜尋',search('globalQ','輸入英雄、特性、陣容或裝備')+'<div id="hits"></div>');drawHits('');$('#globalQ').focus();
}
function drawHits(term){
  const cs=CHAMPS.filter(c=>findChamp(c,term)).sort((a,b)=>Number(b.name===term)-Number(a.name===term));
  const ts=TRAITS.filter(t=>match(term,t.name,t.id));
  const list=COMPS.filter(c=>compMatches(c,term));
  $('#hits').innerHTML=!term.trim()?`<h3>常用查詢</h3><div class="pills">${['保鑣','爵士樂','K/DA','心鋼之聲','超流行'].map(t=>traitBtn(t)).join('')}</div><h3>陣容</h3>${compLinks(COMPS.slice(0,4))}`:
   (ts.length?`<h3>特性</h3><div class="pills">${ts.map(t=>traitBtn(t.name)).join('')}</div>`:'')+
   (cs.length?`<h3>英雄</h3>${cs.map(c=>`<button class="searchresult" data-do="champ" data-key="${c.name}">${portrait(c.name)}${c.name}<small>${c.cost} 費 · ${names(c.traits)}</small></button>`).join('')}`:'')+
   (list.length?`<h3>陣容</h3>${compLinks(list)}`:'')||empty('沒有相符結果。','', '');
}
function showInfo(){
  pop('資料來源與計算方式',`<h3>只採計大師以上場次</h3><p>資料取自 <a href="https://op.gg/zh-tw/tft/meta-trends/comps?region=global&amp;tier=MASTER%2B" target="_blank" rel="noopener">OP.GG 全球大師以上積分場</a>，包含大師、宗師與菁英。陣容採近 3 天資料，裝備只比較該版本收錄的組合。無法確認牌階時不顯示該筆成績。若更新失敗，只會沿用已核對的大師以上資料。「—」表示缺少該項資料，不代表 0%。</p>
  <h3>怎麼看成績</h3><p>吃雞率是拿第一名的比例，前四率是進入前四名的比例。陣容統計涵蓋不同出裝。單件統計只要求該英雄持有指定裝備，其他兩格不限。三件套則要求同時持有三件。不同統計的場次可能重疊，場次越少，百分比越容易變動。</p>
  <h3>19.2b 攻略怎麼用</h3><p>左側數字代表成形人口，皇冠標示主力。慢刷指在指定等級存利息、逐步搜牌，速 8、速 9 則先升人口再找高費核心。站位依射程和分工推算，出裝、過渡和轉陣都是攻略建議。攻略精選預設依搜牌等級排列。</p>
  <h3>圖鑑與計算</h3><p>英雄、技能、特性及獎勵參考 <a target="_blank" rel="noopener" href="https://www.littlebuddybot.com/zh-tw/set/">Little Buddy Bot</a>、<a target="_blank" rel="noopener" href="https://teamfighttactics.leagueoflegends.com/zh-tw/news/media/tft-set-19-prismatic-tour-overview/">Riot 賽季總覽</a>、<a href="https://traitladder.com/" target="_blank" rel="noopener">Trait Ladder</a> 和 <a href="https://github.com/nkhoit/tftkit" target="_blank" rel="noopener">TFTKit</a>。英雄含兩種阿卡莉。技能為繁中摘要，瑟菈紛三種階段合併顯示。特性階梯僅計算已啟動的非唯一特性，不模擬實際戰鬥或商店機率。</p>
  <h3>出裝與配方</h3><p>出裝參考 <a target="_blank" rel="noopener" href="https://tftanalytics.com/zh-tw/">TFT Analytics</a>。英雄的勝率比較分為一般成裝、神器與金裝。金裝指聖光裝備。神器和金裝無法用散件直接合成。特殊裝備圖示取自 OP.GG，配方參考 Little Buddy Bot，一般裝備圖示取自 <a href="https://github.com/ItsAtanas/tft/tree/main/assets/icons" target="_blank" rel="noopener">ItsAtanas/tft</a>。</p><h3>本機設定</h3><p>收藏、配陣條件與轉陣名單只保存在目前瀏覽器。網站不會連接遊戲帳號。</p>
  <p class="small" style="margin-top:18px">RIFF 為玩家製作的非官方攻略。聯盟戰棋、角色及遊戲圖示屬 Riot Games，本站未經 Riot Games 背書。</p>`);
}
function rewardInfo(){
  pop('特性階梯獎勵',`<p>選取增幅時先拿一枚隨機徽章。把不同的非唯一特性同時開在場上，透過玩家對戰依序領獎。10 至 12 階沒有新獎勵。</p><div class="rewards">${Object.entries(rewards).map(([r,v])=>`<div><b>${r} 種</b><span>${v}</span></div>`).join('')}</div><a href="https://www.littlebuddybot.com/zh-tw/trait-ladder/" target="_blank" rel="noopener">19.2b 獎勵表</a>`);
}
const selection = key=>key==='picked'?picked:key==='pEmblems'?pEmblems:opt[key];
const isBadge = mode=>['emblems','pEmblems'].includes(mode);
function picker(mode){
  pickMode=mode;
  const label={emblems:'選擇徽章',include:'鎖定上場英雄',exclude:'排除英雄',collab:'指定本局合作成員',picked:'選擇場上英雄',pEmblems:'選擇持有徽章'}[mode];
  pop(label,`<div class="pickerhead">${search('pickQ',isBadge(mode)?'搜尋特性':'搜尋英雄或特性')}<div class="bar"><span class="small" id="pickedCount"></span><button class="link" data-do="clearPick">清除這一欄</button></div><div class="pills" id="selected"></div></div><div id="pickerGrid"></div><div class="stickybottom">${btn('done','完成選擇','check','primary full')}</div>`);
  drawPick();$('#pickQ').focus();
}
function drawPick(){
  const arr=selection(pickMode),term=$('#pickQ').value,isT=isBadge(pickMode);
  $('#pickedCount').textContent=isT?`已選 ${arr.length} 枚，點選可重複加入`:pickMode==='exclude'||pickMode==='collab'?`已選 ${arr.length} 位`:`已選 ${slots(arr)} / ${pickMode==='include'?opt.level:10} 人口`;
  $('#selected').innerHTML=pills(arr,'pickDel',isT);
  let content='';
  if(isT){
    content=`<div class="emblemGrid">${TRAITS.filter(t=>t.emblem&&match(term,t.name,t.id)).map(t=>`<button class="chip ${arr.includes(t.name)?'on':''}" data-do="toggle" data-key="${t.name}">${traitIcon(t.name)}${short(t.name)} ${arr.includes(t.name)?'×'+arr.filter(x=>x===t.name).length:''}</button>`).join('')}</div>`;
  }else{
    for(let cost of [1,2,3,4,5,7]){
      const candidates=CHAMPS.filter(c=>c.cost===cost&&findChamp(c,term));
      if(candidates.length)content+=`<h3 class="cost" style="--cc:${colors[cost]}">${cost} 費</h3><div class="pool">${candidates.map(c=>`<button class="unit ${arr.includes(c.name)?'chosen':''}" data-do="toggle" data-key="${c.name}" title="${tip(c.name)}" aria-pressed="${arr.includes(c.name)}">${portrait(c.name)}<span class="uname">${short(c.name)}</span>${arr.includes(c.name)?`<i>${icon('check')}</i>`:''}</button>`).join('')}</div>`;
    }
  }
  $('#pickerGrid').innerHTML=content.includes('data-do="toggle"')?content:'<p class="note">無符合項目。</p>';
}
function toggleSelect(n){
  const arr=selection(pickMode);
  if(!isBadge(pickMode)&&arr.includes(n))arr.splice(arr.indexOf(n),1);
  else{
    const limit=pickMode==='include'?opt.level:10;
    if((['picked','include'].includes(pickMode)&&slots([...arr,n])>limit)||(isBadge(pickMode)&&arr.length>=10)){
      $('#pickedCount').textContent='已達上限，請先移除其他選項。';return;
    }
    if(n.startsWith('阿卡莉')&&['include','picked'].includes(pickMode)){
      const other=arr.findIndex(x=>x.startsWith('阿卡莉'));
      if(other>=0)arr.splice(other,1);
    }
    if(['include','exclude'].includes(pickMode)){
      const opposite=pickMode==='include'?'exclude':'include';
      opt[opposite]=opt[opposite].filter(x=>x!==n);
    }
    arr.push(n);
  }
  drawPick();
}
function refreshTools(){
  if(view==='ladder')updateLadder();else if(view==='pivot')drawPivot();
}
function addHero(n,toPivot){
  modal.close();
  if(toPivot&&!picked.includes(n)&&slots([...picked.filter(x=>!(n.startsWith('阿卡莉')&&x.startsWith('阿卡莉'))),n])>10){toast('已滿 10 人口，請先移除英雄。');return}
  let list=[...(toPivot?picked:opt.include)];
  if(n.startsWith('阿卡莉'))list=list.filter(x=>!x.startsWith('阿卡莉'));
  if(!list.includes(n))list.push(n);
  if(slots(list)>10){toast('已滿 10 人口，請先移除英雄。');return}
  if(toPivot){picked=list;go('pivot');return}
  opt.include=list;opt.exclude=opt.exclude.filter(x=>x!==n);
  opt.level=Math.max(opt.level,slots(list),who[n].minLevel);opt.maxCost=Math.max(opt.maxCost,who[n].cost);
  if(who[n].unlock)opt.noUnlock=false;
  go('ladder');
}
async function copyText(s,label='陣容文字'){
  try{await navigator.clipboard.writeText(s);toast('已複製'+label)}catch{
    pop('複製'+label,`<textarea id="copyText" readonly>${esc(s)}</textarea><p class="small">已選取內容，可直接複製。</p>`);$('#copyText').select();
  }
}
const exampleUnits=['莉莉亞','妮可','希格斯','路西恩','巴德','梅爾','亞盧妮'];
const actions={
  gearTab(k){gearView.tab=k;gearRefresh();modal.scrollTop=0},
  gearKind(k){
    if(!gearKinds.includes(k))return;
    Object.assign(gearView,{kind:k,part:'',expanded:'',allSamples:false});
    gearRefresh();
  },
  gearSort(k){gearView.sort=Number(k);gearView.expanded='';gearRefresh()},
  gearSamples(){gearView.allSamples=!gearView.allSamples;gearView.expanded='';gearRefresh()},
  gearItem(n){gearView.item=n;gearView.kind=itemKind(n);gearView.part='';gearView.expanded='';gearView.allSamples=false;gearRefresh();const box=$('#gearPanel .recipe');if(box&&box.getBoundingClientRect&&box.getBoundingClientRect().bottom>modal.getBoundingClientRect().bottom)box.scrollIntoView({block:'nearest'})},
  gearPart(n){gearView.kind='item';gearView.part=gearView.part===n?'':n;gearView.expanded='';gearRefresh()},
  gearExpand(n){gearView.expanded=gearView.expanded===n?'':n;gearRefresh();const detail=$('#gearPanel .recipe');if(gearView.expanded&&detail)detail.scrollIntoView({block:'nearest'})},
  worn(k){const [n,item]=k.split('|');champion(n,item);const box=$('#gearPanel .recipe');if(box&&box.getBoundingClientRect&&box.getBoundingClientRect().bottom>modal.getBoundingClientRect().bottom)box.scrollIntoView({block:'nearest'})},

  ladder(){go('ladder')},pivot(){go('pivot')},reward:rewardInfo,sources:showInfo,
  search:globalSearch,trait:traitDetail,champ:champion,jump:jumpComp,
  close(){modal.close()},done(){modal.close()},
  saves(){if(typeof liveMode!=='undefined')liveMode='manual';q='';opened='';filter='收藏';go('comps')},
  compFilter(k){filter=k;opened='';drawRows()},
  sort(k){if(!['carry','tank','rollLevel'].includes(k))return;direction=sort===k?-direction:1;sort=k;drawRows()},
  save(k){
    saved=saved.includes(k)?saved.filter(id=>id!==k):[...saved,k];save('saved',saved);
    drawRows();toast(saved.includes(k)?'已加入我的收藏':'已取消收藏');
  },
  open(k){opened=opened===k?'':k;drawRows();const node=$('#row-'+k);if(opened&&node)node.scrollIntoView({block:'start',behavior:'smooth'})},
  clearFilter(){
    if(view==='comps'){filter='全部';q='';opened='';compsPage()}
    else{bookFilter='全部';bookQ='';bookTrait='';bookLocked=false;bookPage()}
  },
  bookFilter(k){bookFilter=k;drawBook()},
  pick:picker,toggle:toggleSelect,
  pickDel(k){selection(pickMode).splice(+k,1);drawPick()},
  clearPick(){selection(pickMode).length=0;drawPick()},
  level(k){opt.level=+k;updateLadder()},solve:updateLadder,
  reset(){opt={...defaults(),emblems:[]};updateLadder()},
  example(){opt={...defaults(),include:['莉莉亞','妮可','希格斯','路西恩','巴德']};updateLadder()},
  star(n){opt.stars[n]=stars()[n]%3+1;updateLadder()},
  choose(i){currentIndex=+i;drawSolution();$('#output').scrollIntoView({block:'start'})},
  pivotBoard(){picked=[...boards[currentIndex].units];pEmblems=[...opt.emblems];pivotStyle='全部';go('pivot')},
  copyBoard(){
    let b=boards[currentIndex];copyText(`${b.slots} 人口 · ${b.active.length} 特性\n${names(b.units)}\n徽章：${names(opt.emblems)}\n${names(b.active)}`);
  },
  lockBoard(){opt.include=[...boards[currentIndex].units];updateLadder()},
  lockOne(n){addHero(n,false)},pickOne(n){addHero(n,true)},
  addEmblem(n){if(opt.emblems.length>=10){toast('最多持有 10 枚徽章');return}if(!opt.emblems.includes(n))opt.emblems.push(n);go('ladder')},
  transfer(k){picked=[...compById[k].units];if(view!=='pivot')pEmblems=[];pivotStyle='全部';go('pivot')},
  toLadder(k){const c=compById[k];opt={...defaults(),level:c.level,include:[...c.units],maxCost:7,emblems:[],target:0};go('ladder')},
  copyComp(k){let c=compById[k];copyText(`${c.name} · ${c.style}\n${names(c.units)}\n${c.carry}：${names(c.items)}\n${c.tank}：${names(c.tankItems)}\n${c.plan.join('\n')}`)},
  useExample(){picked=[...exampleUnits];pEmblems=['保鑣'];pivotStyle='全部';drawPivot()},
  resetPivot(){picked=[];pEmblems=[];pivotStyle='全部';drawPivot()},
  pivotFilter(k){pivotStyle=k;drawPivot()}
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');
  if(!el)return;
  const act=el.dataset.do,key=el.dataset.key;
  if(act.startsWith('del-')){selection(act.slice(4)).splice(+key,1);refreshTools();return}
  actions[act]?.(key);
});
document.addEventListener('input',e=>{
  const {id,value}=e.target;
  if(id==='compQ'){q=value;drawRows()}
  if(id==='bookQ'){bookQ=value;drawBook()}
  if(id==='globalQ')drawHits(value);
  if(id==='pickQ')drawPick();
});
document.addEventListener('change',e=>{
  const {id,value,checked}=e.target;
  if(id==='bookLocked'){bookLocked=checked;drawBook()}
  if(id==='bookTrait'){bookTrait=value;drawBook()}
  if(['target','maxCost','base','noUnlock','sona'].includes(id)){
    opt[id]=id==='noUnlock'?checked:id==='sona'?value:+value;
    if(id==='base')opt.stars={};
    updateLadder();
  }
});
modal.addEventListener('click',e=>{
  if(e.target===modal){
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  }
});
modal.addEventListener('close',()=>{if(pickMode){pickMode='';refreshTools()}});
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!modal.open&&!e.target.matches('input,textarea,select')){e.preventDefault();globalSearch()}
});
window.addEventListener('hashchange',renderPage);
renderPage();

