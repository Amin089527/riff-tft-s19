'use strict';
// S19 static guide, authored for 19.2b. The three lists contain no inferred rates.
// Use tier, name and stage together: several names occur more than once.
const augTiers={s:'銀色',g:'金色',p:'稜鏡'};
const augRounds={'2':'2-1','3':'3-2','4':'4-2'};
const augKinds={經濟:'coin',升等:'layers',重抽:'roll',裝備:'sword',轉職:'hex',輸出:'flash',生存:'heart',站位:'grid',英雄:'users',特殊:'spark'};
const augPool=Object.entries({s:AUG_SILVER,g:AUG_GOLD,p:AUG_PRISM}).flatMap(([tier,rows])=>
  rows.map(([name,stages,kind,effect,tip])=>({tier,name,stages,kind,effect,tip})));
const augSamples={
  morde:{label:'魔鬥凱薩＋殺戮轉',hero:'魔鬥凱薩',items:['@殺戮者'],s:'4',t:'g',picks:['飛昇','天賜聖典II','攜帶型打鐵舖']},
  kaisa:{label:'凱莎＋鬼索',hero:'凱莎',items:['鬼索的狂暴之刃'],s:'3',t:'g',picks:['驚豔全場 機率百分百','玻璃大砲II','史詩重抽']},
  start:{label:'特性階梯開局',hero:'',items:[],s:'2',t:'p',picks:['特性階梯','靈活變通','聖物抉擇']}
};
const augPictures={
  '飛昇':'commander-ascension','天賜聖典II':'celestial-blessing2','攜帶型打鐵舖':'portable-forge',
  '玻璃大砲II':'glass-cannon-ii','史詩重抽':'epic-rolldown','特性階梯':'trait-ladder','靈活變通':'flexible',
  '聖物抉擇':'radiant-relics','鱗光四射':'all-that-shimmers','鱗光四射+':'all-that-shimmers',
  '神偷軍團':'bandof-thieves-i','小型禮包':'small-grab-bag','殺戮者之冠':'slayer-crown','保鑣訓練':'bodyguard-training',
  '治癒靈球II':'healing-orbs-ii','巴龍巢穴':'barons-lair','稜鏡票券':'gacha-addict','潘朵拉的道具III':'pandoras-radiant-box',
  '不完全飛昇':'commander-partial-ascension','集中火力':'focused-fire','電光反擊II':'electrocharge2','防禦高塔':'the-tower',
  '天賜聖典':'celestial-blessing1','天賜聖典III':'celestial-blessing3','備用弓箭':'backup-bows','銀湯匙':'silver-spoon'
};
const augFit=(a,s,t)=>a.tier===t&&a.stages.includes(s);
const augList=(s,t)=>augPool.filter(a=>augFit(a,s,t));
const augClean=n=>n.normalize('NFKC').replace(/[\s、！!，。．「」]/g,'').toLowerCase().replace(/iii/g,'3').replace(/ii/g,'2').replaceAll('鏢','鑣');
const augPicture=a=>{
  const file=augPictures[a.name];
  return `<span class="augMedal">${file?`<img alt="" referrerpolicy="no-referrer" src="https://c-tft-api.op.gg/img/set/19/tft-augment/${file}.jpg">`:icon(augKinds[a.kind])}</span>`;
};
let augState;
function augAddress({hero='',items=[],s='3',t='g',picks=[],units=[]}){
  const q=new URLSearchParams({s,t});
  if(hero)q.set('h',who[hero].key);
  for(const n of items)q.append('i',n);
  for(const n of units)q.append('u',who[n].key);
  for(const n of picks)q.append('a',n);
  return 'augments?'+q;
}
function augParse(hash){
  const q=new URLSearchParams(hash.split('?')[1]||'');
  const heroOf=id=>CHAMPS.find(c=>c.key===id)?.name||'';
  const hero=heroOf(q.get('h'));
  const s=Object.hasOwn(augRounds,q.get('s'))?q.get('s'):'3';
  const t=Object.hasOwn(augTiers,q.get('t'))?q.get('t'):'g';
  const options=augList(s,t);
  const picks=[...new Set(q.getAll('a'))].filter(n=>options.some(a=>a.name===n)).slice(0,3);
  let items=[...q.getAll('i')].filter(n=>hero&&pairKnown(n)&&!pairIntrinsic(hero,n)).slice(0,2);
  if(items.some(isGloves))items=[items.find(isGloves)];
  if(items[0]&&items[0]===items[1]&&(items[0].startsWith('@')||SPECIAL_ITEMS[items[0]]?.unique))items.pop();
  const units=[...q.getAll('u')].map(heroOf);
  const valid=units.every(Boolean)&&units.includes(hero)&&new Set(units).size===units.length&&slots(units)<=10;
  return {hero,items,units:valid?units:[],s,t,picks,kind:'全部',q:''};
}
function augExample(hero,items=[],units){
  const previous=hero&&hero===augState?.hero?augState:null;
  const sample=hero==='魔鬥凱薩'?augSamples.morde:hero==='凱莎'?augSamples.kaisa:null;
  return augAddress({...(previous||sample),hero,items,units:units??previous?.units??[]});
}
function augTrait(a){
  const base=a.name.replace(/之[冠環]$/,'');
  if(base===a.name||!a.effect.includes('徽章'))return '';
  return TRAITS.find(t=>t.emblem&&augClean(base)===augClean(t.name))?.name||'';
}
function augAdvice(a,p){
  const h=p.hero,n=a.name,held=p.items.map(i=>SPECIAL_ITEMS[i]?.base||i);
  const members=p.units.length?p.units:h?[h]:[];
  const emblem=augTrait(a);
  if(emblem&&members.length){
    const already=members.filter(u=>who[u].traits.includes(emblem)).length+Number(held.includes('@'+emblem));
    const step=what[emblem]?.steps.find(x=>x>already);
    if(!step)return '這套陣容已達該特性的最高門檻。可用徽章替換一位湊特性的棋子。';
    const rest=step-already-1;
    const limit=held.includes('@'+emblem)||who[h].traits.includes(emblem)?'徽章要給其他沒有此特性的英雄。':'';
    if(emblem==='K/DA')return a.tip+' K/DA 另計星等，可用特性階梯核對。';
    return `${p.units.length?'陣容':'已選主力和裝備'}有 ${already} 個${emblem}，加徽章${rest?'後還差 '+rest+' 個才到 '+step:'就能開 '+step} ${emblem}。${limit}`;
  }
  if(n==='特性階梯')return '適合想靠多種小特性拿獎勵的開局。拿到保鑣轉時，可先用一名保鑣搭配戴徽章的隊友。';
  if(n==='保鑣訓練')return '提供全隊雙防，沒有送保鑣徽章。要湊特性階梯時別把它算成一個保鑣。';
  if(n==='驚豔全場 機率百分百'){
    if(h&&h!=='凱莎'&&h!=='伊芙琳'&&!members.includes('凱莎'))return '需要凱莎與伊芙琳搭配。若以'+h+'為主力，先考慮能否騰出兩個位置。';
    return (held.includes('鬼索的狂暴之刃')&&h==='凱莎'?'鬼索加快凱莎普攻，能更快疊暴擊。':'適合讓凱莎持續普攻。')+'處決由伊芙琳觸發，記得留她的位置。';
  }
  if(h==='魔鬥凱薩'){
    const slayer=held.includes('@殺戮者');
    if(n==='飛昇')return '適合前排撐得過 12 秒的長戰。魔鬥凱薩能靠吸血拖時間，太早倒下就吃不到加成。';
    if(n.startsWith('天賜聖典'))return slayer?'殺戮者啟動後已有吸血。這項還能保護隊友、把溢補變成盾，適合全隊都需要續戰力時。':'魔鬥凱薩本身能吸血，這項的額外價值在於溢補護盾和隊友也能回血。';
    if(n==='攜帶型打鐵舖'&&slayer)return '殺戮轉已占一格。神器若放不進剩下兩格，也可以交給主坦或副輸出。四選一未必出指定神器。';
    if(n==='史詩重抽')return '等級 8 才有重抽，無法取代魔鬥凱薩的解鎖條件。適合先找過渡主力與前排。';
  }
  if(h==='凱莎'&&n==='玻璃大砲II')return '凱莎站後排能直接增傷。前排不穩或敵方能打後排時，開場少血的風險更高。';
  if(h==='凱莎'&&n==='史詩重抽')return '適合升 8 找高費隊友。若打算停在 7 等追三星凱莎，這批重抽會來得太晚。';
  if(n.startsWith('珠光蓮花')&&held.some(i=>['無盡之刃','寶石手套'].includes(i)))return '主力裝備已有技能暴擊。額外精準會轉成暴擊傷害，其他隊友仍能獲得技能暴擊。';
  if(n.startsWith('神偷軍團')&&held.length)return '竊賊手套占滿三格，不能再配原本選的裝備。可以給空裝的副輸出或副坦。';
  if(n==='堅守前線'&&h&&who[h].range===1)return '加成給後兩排，近戰主力站前面吃不到。適合還有另一位後排輸出的陣容。';
  return a.tip;
}

function augDetails(a,p){
  const trait=augTrait(a);
  let link='';
  if(trait)link=btn('trait','看'+esc(trait)+'門檻','hex','',trait);
  else if(a.name==='特性階梯')link=btn('ladder','開特性階梯計算機','calc');
  else if(p.hero&&['攜帶型打鐵舖','聖物抉擇'].includes(a.name)){
    const art=a.name==='攜帶型打鐵舖';
    link=btn('augItem',art?'查神器配裝':'查金裝配裝','sword','',art?'artifact':'radiant');
  }
  return `<div class="augCardTitle">${augPicture(a)}<div><span>${augTiers[a.tier]} · ${esc(a.kind)}</span><h3>${esc(a.name)}</h3></div></div>
    <p>${esc(a.effect)}</p><div class="augTip"><b>適合什麼情況</b><p>${esc(augAdvice(a,p))}</p></div>${link}`;
}
function augCard(a,p,i){
  if(!a)return `<button class="augBlank" data-do="augFind">${icon('plus')} 加入第${['一','二','三'][i]}個選項</button>`;
  return `<article class="augCard">${ib('augRemove','移除'+a.name,'close',a.name)}${augDetails(a,p)}</article>`;
}
function augContext(p){
  const hero=p.hero;
  const deck=p.units.length?`<div class="augUnits" aria-label="參考陣容">${p.units.map(n=>`<span title="${esc(n)}">${portrait(n)}</span>`).join('')}</div>`:'';
  const board=networkState?.board;
  const ranked=p.units.length&&masterScope(board)&&board.patch==='19.2b'&&board.decks.find(d=>d.units.length===p.units.length&&d.units.every(u=>p.units.includes(u)));
  const note=ranked?`<p class="augRecord">${esc(ranked.name)} · 大師以上陣容吃雞率 ${per(ranked.win)} · ${fmtGames(ranked.games)} 場，涵蓋所有增幅選擇。</p>`:'';
  return `<div class="augContext">
    <button class="augWho" data-do="augChooseHero">${hero?portrait(hero):icon('users')}<b>${esc(hero||'選主力英雄')}</b>${icon('down')}</button>
    ${p.items.map(n=>`<span class="augItem">${pairPic(n)}${esc(pairName(n))}</span>`).join('')}
    ${hero?btn('augLoadout',p.items.length?'回配裝查詢':'選裝備或轉職','shield','link')+ib('augResetHero','取消英雄與裝備','close'):''}
    ${deck}${note}</div>`;
}
function augSection(){
  const p=augState, options=augList(p.s,p.t);
  const cards=p.picks.map(n=>options.find(a=>a.name===n));
  const examples=Object.entries(augSamples).map(([k,r])=>`<button data-do="augSample" data-key="${k}">${esc(r.label)}</button>`).join('');
  const kinds=['全部',...Object.keys(augKinds).filter(k=>options.some(a=>a.kind===k))];
  const menu=`<select id="augKind" aria-label="篩選增幅用途">${kinds.map(k=>`<option ${p.kind===k?'selected':''} value="${k}">${k==='全部'?'全部用途':k}</option>`).join('')}</select>`;
  main.innerHTML=`<section id="augRoot" class="aug-${p.t}">${pageHead('增幅三選一','選回合與稀有度，並排比較效果、適用陣容和取捨。',btn('augShare','複製比較連結','copy'))}
    <div class="augExamples"><b>試看範例</b>${examples}</div>
    <div class="augControls">${tabs('augStage',Object.entries(augRounds),p.s)}${tabs('augTier',Object.entries(augTiers),p.t)}
      <button class="link" data-do="augClear" ${p.picks.length?'':'disabled'}>清空選項</button></div>
    <div id="augContextBox">${augContext(p)}</div>
    <div class="augCards" aria-live="polite">${[0,1,2].map(i=>augCard(cards[i],p,i)).join('')}</div>
    <div class="augInfo">${icon('info')}<span>19.2b 攻略建議 · 大師以上增幅勝率暫無可核實樣本。</span><button class="link" data-do="augSources">資料說明</button></div>
    <div class="augFilter"><h2>增幅圖鑑 <small id="augCount"></small></h2>${search('augQ','搜尋增幅、英雄或效果',p.q)}${menu}</div>
    <div id="augList"></div></section>`;
  augResults();
}
function augMatches(a,q){
  const aliases={'攜帶型打鐵舖':'神器 奧恩 打鐵鋪','聖物抉擇':'金裝 光明','特性階梯':'保鑣 轉職 階梯','驚豔全場 機率百分百':'凱莎 鬼索 伊芙琳','天賜聖典II':'吸血 續航'};
  const full=augClean([a.name,a.effect,a.kind,a.tip,aliases[a.name]||'',augTrait(a)?augTrait(a).replace(/者$/,'')+'轉職':''].join(' ').replaceAll('魔鬥','魔豆')+' '+a.effect+' '+a.tip);
  return q.trim().split(/\s+/).every(w=>full.includes(augClean(w)));
}
function augResults(){
  const p=augState,options=augList(p.s,p.t);
  const rows=options.filter(a=>(p.kind==='全部'||a.kind===p.kind)&&augMatches(a,p.q));
  $('#augCount').textContent=rows.length+' / '+options.length;
  const other=p.q.trim()&&!rows.length?augPool.filter(a=>augMatches(a,p.q)).slice(0,8):[];
  const card=a=>{
    const on=p.picks.includes(a.name);
    const action=on?'移除':p.picks.length===3?'替換':'加入';
    return `<button class="augRow" data-do="augToggle" data-key="${esc(a.name)}" aria-pressed="${on}" aria-label="${action} ${esc(a.name)}">
      <span class="augTag">${icon(augKinds[a.kind])}${a.kind}</span><span><b>${esc(a.name)}</b><small>${esc(a.effect)}</small></span>
      <span class="augRowAct">${icon(on?'minus':p.picks.length===3?'swap':'plus')}${action}</span></button>`;
  };
  $('#augList').innerHTML=rows.length?`<div class="augGrid">${rows.map(card).join('')}</div>`:
    `<div class="panel augNone"><p>${augRounds[p.s]} 的${augTiers[p.t]}增幅中沒有符合篩選的結果。</p>
    ${other.length?'<p>其他符合的項目，點選會換到對應分類並重新比較。</p>'+other.map(a=>
      btn('augSwitch',esc(a.name)+' · '+augTiers[a.tier]+' '+[...a.stages].map(x=>augRounds[x]).join(' / '),'swap','',augPool.indexOf(a))).join(''):''}
    ${btn('augResetSearch','重設篩選','roll')}</div>`;
}
function augSave(){
  const p=augState;
  history.replaceState(null,'','#'+augAddress(p));
  augSection();
}
function augFilter(s,t){
  if(!Object.hasOwn(augRounds,s)||!Object.hasOwn(augTiers,t))return;
  const p=augState;
  // Preserve only identical records. A second Blind Box can have the same name and a different cost.
  const old=augList(p.s,p.t);
  p.picks=p.picks.filter(n=>old.some(a=>a.name===n&&augFit(a,s,t)));
  Object.assign(p,{s,t,kind:'全部',q:''});
  augSave();
}
function augRemove(n){
  augState.picks=augState.picks.filter(k=>k!==n);
  augSave();
}
function augToggle(n){
  const p=augState, a=augList(p.s,p.t).find(a=>a.name===n);
  if(!a)return;
  if(p.picks.includes(n))return augRemove(n);
  if(p.picks.length===3){
    p.next=n;
    pop('要換掉哪一個？',`<div class="augSwap">${augDetails(a,p)}
       ${p.picks.map((k,i)=>btn('augReplace','替換「'+esc(k)+'」','swap','',String(i))).join('')}</div>`);
    return;
  }
  p.picks.push(n);
  augAfterPick();
}
function augAfterPick(){
  augState.q='';
  augSave();
  $('#augContextBox').scrollIntoView({block:'start'});
}
function augHeroes(q){
  $('#augHeroes').innerHTML=CHAMPS.filter(c=>match(q,champAliases(c),c.traits,c.role)).map(c=>
    `<button class="pairOption" data-do="augHeroChange" data-key="${esc(c.name)}">${portrait(c.name)}<span>${esc(c.name)}<small>${c.cost} 費</small></span></button>`).join('')||'<p>查無符合的英雄。</p>';
}
function augPage(){
  augState=augParse(location.hash);
  augSection();
}
Object.assign(actions,{
  augPage,
  augSample(k){if(Object.hasOwn(augSamples,k))go(augAddress(augSamples[k]))},
  augHero(n){if(Object.hasOwn(who,n))go(augExample(n))},
  augGear(){go(augExample(pairLocked(),pairState.owned))},
  augDeck(k){const f=formationStore[k];if(f?.deck)go(augExample(f.hero,f.owned,f.deck.units))},
  augChooseHero(){pop('選主力英雄',search('augHeroQ','搜尋英雄或特性')+'<div id="augHeroes"></div>');augHeroes('');$('#augHeroQ').focus()},
  augHeroChange(n){if(!Object.hasOwn(who,n))return;modal.close();if(n!==augState.hero){Object.assign(augState,{hero:n,items:[],units:[]});augSave()}},
  augResetHero(){Object.assign(augState,{hero:'',items:[],units:[]});augSave()},
  augLoadout(){go(pairAddress(augState.items,augState.hero))},
  augItem(k){
    modal.close();
    const p=augState,add=p.items.length===1&&!isGloves(p.items[0]);
    // Use the gear page's picker with a snapshot of this comparison, leaving the original gear state untouched.
    pairOpen(add?1:0,p.hero,k,add?[...p.items]:[]);
  },
  augStage(s){augFilter(s,augState.t)},augTier(t){augFilter(augState.s,t)},
  augToggle,augRemove,
  augReplace(i){
    const p=augState;
    if(!p.picks[i]||!p.next||p.picks.includes(p.next)||!augList(p.s,p.t).some(a=>a.name===p.next))return;
    p.picks[i]=p.next;p.next='';modal.close();augAfterPick();
  },
  augSwitch(i){
    const a=augPool[i];if(!a)return;
    Object.assign(augState,{t:a.tier,s:a.stages.includes(augState.s)?augState.s:a.stages[0],kind:'全部',picks:[a.name]});augAfterPick();
  },
  augClear(){augState.picks=[];augSave()},
  augResetSearch(){augState.q='';augState.kind='全部';augSave()},
  augFind(){$('#augQ').focus();$('#augQ').scrollIntoView({block:'center'})},
  augShare(){copyText(location.origin+location.pathname+'#'+augAddress(augState),'比較連結')},
  augSources(){pop('增幅資料與勝率',`<p>圖鑑依 <a href="https://op.gg/zh-tw/tft/set/19" target="_blank" rel="noopener">OP.GG 的 S19 目錄</a>整理，涵蓋銀色 89 筆、金色 138 筆和稜鏡 119 筆。圖鑑與搭配說明對應 19.2b，為手動整理的攻略。個別裝置另有出現條件。</p>
    <p><a href="https://teamfighttactics.leagueoflegends.com/zh-tw/news/game-updates/teamfight-tactics-patch-14-23-notes/" target="_blank" rel="noopener">Riot 從對戰紀錄移除增幅資料</a>後，目前無法從這些紀錄核對全球大師以上各階段的增幅吃雞率、前四率與場次。</p>
    <p><a href="https://op.gg/zh-tw/tft/meta-trends/augments" target="_blank" rel="noopener">OP.GG</a> 和 <a href="https://www.metatft.com/augments" target="_blank" rel="noopener">MetaTFT</a> 提供的是玩家評級。頁面上的陣容與配裝統計各自涵蓋多種增幅選擇。</p>`)},
  augRefresh(){if(view==='augments'&&augState)$('#augContextBox').innerHTML=augContext(augState)}
});
document.addEventListener('input',e=>{
  if(e.target.id==='augQ'){augState.q=e.target.value;augResults()}
  if(e.target.id==='augHeroQ')augHeroes(e.target.value);
});
document.addEventListener('change',e=>{
  if(e.target.id==='augKind'){augState.kind=e.target.value;augResults()}
});
if(view==='augments')augPage();
