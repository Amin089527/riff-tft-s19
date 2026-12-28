import {illegalCombo} from './equipment.mjs';
// These keys match TRAITS in public/roster.js. Prefixing emblems keeps a
// trait such as Ionic Spark distinct from the ordinary item of that name.
const traits = new Map(Object.entries({
  Hyperpop:'超流行', Classical:'古典樂', BeachPop:'海灘流行樂', Jazz:'爵士樂',
  Pentakill:'殺五社', Heartsteel:'心鋼之聲', Rock:'搖滾樂', Illbeats:'IllBeats',
  IonicSpark:'Ionic Spark', KDA:'K/DA', TrueDamage:'True Damage',
  Arcanist:'奧術大師', Bodyguard:'保鑣', Choreographer:'編舞者',
  Prodigy:'不世之才', Hitmaker:'金曲製造機', Manager:'經紀人', Renegade:'叛徒',
  Slayer:'殺戮者', Swiftstriker:'迅捷先鋒', Juggernaut:'重裝戰士', Frontman:'主唱'
}).map(([id, name]) => [id.toLowerCase(), '@'+name]))
export const emblems = new Set([...traits.values()].map(name=>name.slice(1)))

const traitKey = value => typeof value === 'string'
  ? value.toLowerCase().replace(/^da_/, '').replace(/^19_/, '').replace(/_?19$/, '').replace(/[^a-z0-9]/g,'')
  : ''

export function emblemMap(catalog) {
  if (!Array.isArray(catalog?.data) || catalog.isError || catalog.error ||
      (catalog.set != null && Number(catalog.set) !== 19)) return {}
  const out = {}, ambiguous = new Set()
  for (const row of catalog.data) {
    const id = row?.apiName
    // This placeholder is the S19 ID in OP.GG's catalog. Require the
    // localized English name or associated trait as a second check.
    if(id==='TFT_Emblem_CHANGEME' && Number(catalog.set)===19){
      if(/^prodigy emblem$/i.test(row.name)||row.associatedTraits?.some?.(n=>traitKey(n)==='prodigy'))out[id]='@不世之才'
      continue
    }
    if (typeof id !== 'string' || !/^DA_[a-z0-9_]{1,80}_Emblem$/i.test(id)) continue
    const base = id.replace(/_Emblem$/i, '')
    if ((base.match(/\d+/g) || []).some(d => d !== '19')) continue
    const keys = [base]
    if (Array.isArray(row.associatedTraits)) keys.push(...row.associatedTraits)
    if (typeof row.name === 'string' && / emblem$/i.test(row.name)) keys.push(row.name.slice(0,-7))
    const matches = new Set(keys.map(k => traits.get(traitKey(k))).filter(Boolean))
    if (matches.size === 0) continue
    const [name] = matches
    if (matches.size !== 1 || (out[id] && out[id] !== name)) ambiguous.add(id)
    out[id] = name
  }
  for (const id of ambiguous) delete out[id]
  return out
}

function numeric(value) {
  if (typeof value === 'number') return value
  if (typeof value !== 'string' || !/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value.trim())) return NaN
  return Number(value.replaceAll(',', ''))
}

// Keep observations as exact integer counts. Filtering and percentages are
// applied later, only to the complete combination on the selected champion.
export function queryRows(raw, heroId, byId) {
  if (!Array.isArray(raw?.data) || raw.error || raw.isError ||
      typeof heroId !== 'string' || !heroId ||
      !byId || typeof byId !== 'object' || Array.isArray(byId)) return []
  const builds = new Map()
  for (const row of raw.data) {
    if (row?.characterId !== heroId || !Array.isArray(row.itemNames) || row.itemNames.length !== 3) continue
    const items = Array.from(row.itemNames,id =>
      typeof id === 'string' && (id.startsWith('DA_')||id==='TFT_Emblem_CHANGEME') && Object.hasOwn(byId,id) ? byId[id] : null)
    if (items.some(name => typeof name !== 'string' || !name.trim()) || illegalCombo(items)) continue
    const emblems = items.filter(name => name.startsWith('@'))
    if (new Set(emblems).size !== emblems.length) continue
    const games = numeric(row.itemCount), top = numeric(row.top4Count), wins = numeric(row.winCount)
    if (![games,top,wins].every(Number.isSafeInteger) || games < 1 || wins < 0 || wins > top || top > games) continue
    if (row.totalChampionCount != null) {
      const total = numeric(row.totalChampionCount)
      if (!Number.isSafeInteger(total) || total < games) continue
    }
    const validRate = (v,n) => v == null ||
      (numeric(v) >= 0 && numeric(v) <= 1 && Math.abs(numeric(v)-n/games) <= 0.00051)
    if (!validRate(row.winRate,wins) || !validRate(row.top4Rate,top)) continue
    const key = JSON.stringify([...items].sort())
    if (!builds.has(key) || builds.get(key)[3] < games) builds.set(key,[...items,games,top,wins])
  }
  return [...builds.values()].sort((a,b) => b[3]-a[3])
}
