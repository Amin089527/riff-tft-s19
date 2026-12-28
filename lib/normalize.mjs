import {illegalCombo} from './equipment.mjs';
// Convert OP.GG tool results into plain domain records. Never evaluate remote data.
import {recipes as deckRecipes} from './catalog.mjs'
const object = v => !!v && typeof v === 'object' && !Array.isArray(v)
const key = v => typeof v === 'string' ? v.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '') : ''
const flat = obj => Object.fromEntries(Object.entries(obj).map(([k,v]) => [key(k),v]))
const get = (obj, keys) => keys.map(k => obj[k]).find(v => v != null)
const versions = ['patch','patchversion','gameversion','version','currentpatch','tftversion','版本']

function parse(input) {
  if (typeof input !== 'string') return input
  const json = input.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')
  try { return JSON.parse(json) } catch { return null }
}

function tabular(obj) {
  const headers = obj.headers ?? obj.columns
  if (!Array.isArray(headers)) return null
  const fields = headers.map(h => object(h) ? h.key ?? h.field ?? h.name ?? h.label : h)
  if (fields.some(h => !key(h)) || new Set(fields.map(key)).size !== fields.length) return []
  const rows = obj.rows ?? obj.data
  return Array.isArray(rows) ? rows.map(r => Array.isArray(r) && r.length === fields.length
    ? Object.fromEntries(fields.map((k,i) => [k,r[i]])) : object(r) ? r : null) : []
}

const topKeys = ['top4rate','top4percentage','top4pct','top4','topfourrate','topfour','top4ratio','top4probability','前四率','前4率']
const winKeys = ['winrate','winpercentage','winpct','winratio','win','firstplacerate','top1rate','firstplacepercentage','吃雞率','勝率']
const gameKeys = ['games','gamecount','gamesplayed','totalgames','matches','matchcount','playcount','plays','samplecount','samplesize','totalcount','count','gamescount','場次','場']
const avgKeys = ['averageplacement','averageplace','averageposition','averagerank','avgplace','avgplacement','avgrank','avgposition','avg','平均名次','平均排名']
const statsKeys = ['statistics','stats','stat','performance','metrics','value','summary','data']

function collect(raw, accept) {
  const patches = new Set()
  const seen = new WeakSet()
  function visit(obj, depth=0) {
    if (!obj || typeof obj !== 'object' || seen.has(obj) || depth > 16 || obj.isError || obj.error) return
    seen.add(obj)
    const walk = v => visit(v,depth+1)
    if (Array.isArray(obj)) return obj.forEach(walk)
    const f = flat(obj)
    for (const k of versions) {
      const v = f[k]
      if (typeof v !== 'string') continue // JSON numbers cannot distinguish 19.10 and 19.1.
      const m = v.trim().match(/^(?:patch\s*|v)?(\d{1,2}\.\d{1,2}[a-z]?)$/i)
      if (m) patches.add(m[1].toLowerCase())
    }
    if (obj.type === 'text' && typeof obj.text === 'string') return walk(parse(obj.text))
    if (f.structuredcontent) return walk(parse(f.structuredcontent))
    if (object(f.meta)) walk(f.meta)
    if (object(f.metadata)) walk(f.metadata)
    const table = tabular(f)
    if (table) return table.forEach(walk)
    const stats = {...f}
    for (const k of statsKeys) if (object(f[k])) {
      const part=flat(f[k])
      Object.assign(stats,part)
      if(object(part.label)) Object.assign(stats,flat(part.label))
    }
    if(stats.games==null&&stats.compscount!=null) stats.games=stats.compscount
    if (get(stats,topKeys) != null || get(stats,winKeys) != null) {
      if (get(stats,topKeys) != null && get(stats,winKeys) != null) accept(f,stats)
      // A summary may be next to rows with their own statistics. Do not
      // propagate parent rates into any components of a multi-item build.
    }
    for (const [k,v] of Object.entries(f)) {
      if (typeof v === 'string' && ['result','data','payload','response'].includes(k)) walk(parse(v))
      else if (typeof v === 'object') walk(v)
    }
  }
  visit(parse(raw))
  return patches.size === 1 ? [...patches][0] : null
}

function number(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN
  if (typeof v !== 'string') return NaN
  const s = v.trim()
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s) ? Number(s.replaceAll(',','')) : NaN
}

function statsFor(obj, deck=false) {
  const raw = [get(obj,topKeys),get(obj,winKeys)]
  const percent = v => typeof v === 'string' && /[%％]\s*$/.test(v)
  let [top4,win] = raw.map(v=>number(percent(v) ? v.replace(/[%％]\s*$/,'') : v))
  if (!raw.some(percent) && top4 <= 1 && win <= 1) {
    top4 *= 100
    win *= 100
  }
  const g = get(obj,gameKeys)
  const games = g == null && deck ? null : number(g)
  if (games !== null && (!Number.isSafeInteger(games) || games <= 0)) return null
  if (!(0 <= win && win <= top4 && top4 <= 100)) return null
  return {top4:+top4.toFixed(4),win:+win.toFixed(4),games}
}

const gearAliases = {
  '精進之矛':['Shojin','Shojins','SpearOfShojin'],
  '寶石手套':['JG','JeweledGauntlet'],
  '鬼索的狂暴之刃':['Guinsoo','Rageblade'],
  '正義手套':['HandOfJustice','UnstableConcoction'],
  '石像鬼磐核':['GargoyleStoneplate','Gargoyle'],
  'Ionic Spark':['離子火花'],
  '死亡之帽':['Deathcap','Rabadons'],
  '打手連枷':['Guardbreaker'],
  '竊賊手套':['ThievesGloves'],
  '堅定之心':['SteadfastHammer'],
  '日炎斗篷':['SunfireCape'],
  '最後耳語':['LastWhisper'],
  '嗜血者':['Bloodthirster'],
  '泰坦的決意':['TitansResolve'],
  '夜色緣界':['GuardianAngel'],
  '無盡之刃':['InfinityEdge'],
  '龍之爪':['DragonsClaw']
}

function heroIndex(roster) {
  const index = new Map()
  for(const c of roster) {
    for (const id of [c.key,c.en,c.name,c.id,c.apiName]) if(key(id)) index.set(key(id),c.name)
    const suffix = key(c.key).replace(/^da19|^da/,'').replace(/19(?:indie)?$/,'')
    for (const id of [suffix,key(c.en)]) if(id) {
      index.set('tft19'+id,c.name)
      index.set('da'+id+'19',c.name)
    }
    if (suffix === 'nunu') index.set('nunu',c.name)
  }
  return index
}

function itemIndex(recipes) {
  const index = new Map()
  for (const [name,r] of Object.entries(recipes)) {
    const aliases = [name,r.en,r.id,r.apiName,...(gearAliases[name]||[])]
    for (const id of aliases.map(key).filter(Boolean)) {
      index.set(id,name)
      index.set('tftitem'+id,name)
      index.set('tft19item'+id,name)
    }
  }
  return index
}

const heroKeys = ['champion','championid','championkey','championname','unit','unitid','unitname','characterid','英雄']
const itemKeys = ['item','itemid','itemkey','itemname','equipment','道具','裝備']
const generic = ['apiname','id','key','name','displayname']
const group = ['items','itemids','itemnames','itemkeys','itemlist','itembuild','itemcombination','itemset','combination','build','equips','equipments','道具組合','裝備組合']

function resolve(value, index, keys, depth=0) {
  if(depth>4) return null
  if(!object(value)) return index.get(key(value)) || null
  const f = flat(value)
  const matches = new Set()
  for(const k of [...keys,...generic]) {
    if (f[k] == null) continue
    const name = resolve(f[k],index,keys,depth+1)
    if(name) matches.add(name)
  }
  return matches.size === 1 ? [...matches][0] : null
}

function arrayOf(v) {
  if (Array.isArray(v)) return v
  if (typeof v !== 'string') return null
  if(v.trim().startsWith('[')) return parse(v)
  return v.split(/[,，、|;+]/).map(s=>s.trim())
}

function single(row,index,items) {
  if (Object.keys(row).some(k=>/^(?:item|itemid|itemname|slot|equipment)\d/.test(k))) return null
  if (row.itemcount != null && number(row.itemcount)!==1) return null
  let only
  for(const k of group) if(row[k]!=null) {
    const entries = arrayOf(row[k])
    if (!Array.isArray(entries) || entries.length!==1) return null
    if (items) {
      const id=resolve(entries[0],index,itemKeys)
      if (!id || (only && only!==id)) return null
      only=id
    }
  }
  const name = resolve(row,index,items ? itemKeys : heroKeys)
  if (only && name && only!==name) return null
  return only || name
}

function observations(raw,index,items) {
  const unique = new Map()
  const patch = collect(raw,(row,stats)=>{
    const s=statsFor(stats)
    if (!s) return
    const name=single(row,index,items)
    if (!name) return
    const before=unique.get(name)
    if (!before || before[3]<s.games) unique.set(name,[name,s.top4,s.win,s.games])
  })
  return {patch, rows:[...unique.values()].sort((a,b)=>b[3]-a[3])}
}

export function normalizeItems(raw,recipes) {
  return observations(raw,itemIndex(recipes),true)
}

export function normalizeChampions(raw,roster) {
  return observations(raw,heroIndex(roster),false)
}

// Deck items are suggestions, independent of the deck's aggregate rates.
// Keep complete, recognized lists only. Never silently drop an unknown item.
const deckItems = new Map()
for (const [name,recipe] of Object.entries(deckRecipes)) {
  for (const alias of [name,recipe.en,...(gearAliases[name]||[])]) {
    deckItems.set(alias.toLowerCase(),name)
    const token=key(alias)
    for(const prefix of ['da_','da_item_','tft_item_','tft19_item_']) deckItems.set(prefix+token,name)
  }
}
function deckItem(id,byId) {
  if(typeof id!=='string'||id.length>120||/emblem|radiant|artifact|ornn|support/i.test(id))return null
  const fixed=deckItems.get(id.toLowerCase())
  const mapped=/^DA_[a-zA-Z0-9_]+$/.test(id)&&Object.hasOwn(byId,id)?byId[id]:null
  if(mapped&&(typeof mapped!=='string'||!Object.hasOwn(deckRecipes,mapped)||(fixed&&fixed!==mapped)))return null
  return mapped||fixed||null
}

export function normalizeDecks(raw,roster,byId={}) {
  const index=heroIndex(roster)
  const decks=[]
  const patch=collect(raw,(f,stats)=>{
    const s=statsFor(stats,true), avg=number(get(stats,avgKeys))
    if(!s || !(avg>=1 && avg<=8)) return
    const rawUnits=arrayOf(get(f,['units','unitids','unitnames','champions','championids','championnames','championlist','members','lineup','deckchampions','英雄','陣容']))
    if(!Array.isArray(rawUnits) || rawUnits.length<3 || rawUnits.length>10) return
    const units=rawUnits.map(u=>resolve(u,index,heroKeys))
    if(units.includes(null) || new Set(units).size!==units.length || units.filter(n=>n.startsWith('阿卡莉')).length>1) return
    const primary=get(f,['carry','carryid','carryname','maincarry','primarycarry','mainchampion','mainchampionid','corechampion','主力','主c'])
    const core=rawUnits.find(u=>object(u)&&u.isCore===true&&Array.isArray(u.items)&&u.items.length>0)
    const hero=resolve(primary??core,index,heroKeys)
    const carry=units.includes(hero) ? hero : null
    const label=get(f,['deckname','compname','name','title','decktitle','陣容名稱'])
    const title=object(label)?label.zh_TW||label.en_US:label
    const name=typeof title==='string' && /^[\p{L}\p{M}\p{N} &’'_.．·+\/()（）\-]{1,60}$/u.test(title.trim()) ? title.trim() : units.slice(0,3).join('、')
    const deck={name,units,carry,avg,...s}
    rawUnits.forEach((unit,i)=>{
      const ids=unit?.items
      if(!Array.isArray(ids)||ids.length<1||ids.length>3)return
      const items=Array.from(ids,id=>deckItem(id,byId))
      if(items.includes(null)||(items.includes('竊賊手套')&&items.length!==1))return
      deck.loadouts??={}
      deck.loadouts[units[i]]=items
    })
    decks.push(deck)
  })
  return {patch,decks}
}

// A set is one observation. itemCount is how many boards used that complete
// set, not a game count for any one of its three items.
export function normalizeBuilds(raw,heroId,byId) {
  if (!Array.isArray(raw?.data) || raw.error || raw.isError ||
      typeof heroId !== 'string' || !heroId || !object(byId)) return []
  const builds = new Map()
  for (const row of raw.data) {
    if (row?.characterId !== heroId || !Array.isArray(row.itemNames) || row.itemNames.length !== 3) continue
    const items = Array.from(row.itemNames,id =>
      typeof id === 'string' && id.startsWith('DA_') && Object.hasOwn(byId,id) ? byId[id] : null)
    if (items.some(name => typeof name !== 'string' || !name.trim()) || illegalCombo(items)) continue
    const games = number(row.itemCount), wins = number(row.winCount), top = number(row.top4Count)
    if (![games,wins,top].every(Number.isSafeInteger) || games < 1 || wins < 0 || wins > top || top > games) continue
    if (row.totalChampionCount != null) {
      const total = number(row.totalChampionCount)
      if (!Number.isSafeInteger(total) || total < games) continue
    }
    // Counts give exact fractions. The supplied rates may have been rounded.
    const consistent = (v,n) => v == null ||
      (number(v) >= 0 && number(v) <= 1 && Math.abs(number(v) - n/games) <= 0.00051)
    if (!consistent(row.winRate,wins) || !consistent(row.top4Rate,top)) continue
    const signature = JSON.stringify([...items].sort())
    if (builds.has(signature) && builds.get(signature).games >= games) continue
    builds.set(signature,{items,top4:+(100*top/games).toFixed(4),win:+(100*wins/games).toFixed(4),games})
  }
  const ranked = [...builds.values()].sort((a,b) => b.games-a.games || b.top4-a.top4)
  if (!ranked.length) return []
  const first = ranked[0], minimum = Math.max(100,Math.ceil(first.games/10))
  const better = ranked.filter(b => b.games >= minimum && b.top4 > first.top4)
    .sort((a,b) => b.top4-a.top4 || b.games-a.games)[0]
  return better ? [first,better] : [first]
}

