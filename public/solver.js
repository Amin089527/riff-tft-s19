// Trait Ladder uses the first breakpoint of each non-unique trait.
function ladderStarCount(name, stars) {
  const value = Number(stars?.[name]);
  return Number.isInteger(value) && value >= 1 && value <= 4 ? value : 2;
}

function countBoard(units, champs, traits, emblems = [], stars = {}) {
  const byName = new Map(champs.map(champ => [champ.name, champ]));
  // K/DA and True Damage are mutually exclusive forms of the same Akali.
  const akali = units.find(name => name.startsWith('阿卡莉'));
  const board = [...new Set(units)]
    .filter(name => !name.startsWith('阿卡莉') || name === akali)
    .map(name => byName.get(name)).filter(Boolean);
  const counts = {};
  const holders = {};
  const usedSlots = new Map(board.map(champ => [champ.name, 0]));
  const contribution = (champ, trait) => trait === 'K/DA' ? ladderStarCount(champ.name, stars) : 1;
  for (const champ of board) {
    for (const name of new Set(champ.traits)) {
      counts[name] = (counts[name] || 0) + contribution(champ, name);
    }
  }

  // Place the most constrained emblems first. A unit has three item slots,
  // and cannot hold its native emblem or two copies of the same emblem.
  const ordinary = traits.filter(trait => !trait.unique && trait.steps?.length);
  const inventory = new Map();
  for (const name of emblems) {
    if (ordinary.some(trait => trait.name === name)) {
      inventory.set(name, (inventory.get(name) || 0) + 1);
    }
  }
  const requests = [...inventory].map(([name, amount]) => ({
    name, amount, eligible: board.filter(champ => !champ.traits.includes(name))
  }));
  requests.sort((a, b) => (a.eligible.length - a.amount) - (b.eligible.length - b.amount));
  for (const {name, amount, eligible} of requests) {
    eligible.sort((a, b) => contribution(b, name) - contribution(a, name)
      || usedSlots.get(a.name) - usedSlots.get(b.name));
    for (const champ of eligible) {
      if (usedSlots.get(champ.name) >= 3) continue;
      (holders[name] ||= []).push(champ.name);
      usedSlots.set(champ.name, usedSlots.get(champ.name) + 1);
      counts[name] = (counts[name] || 0) + contribution(champ, name);
      if (holders[name].length === amount) break;
    }
  }
  const active = ordinary
    .filter(trait => counts[trait.name] >= trait.steps[0])
    .map(trait => trait.name);
  const cost = board.reduce((sum, champ) => sum + Number(champ.cost), 0);
  const slots = board.length + Number(board.some(champ => champ.name === '巴龍納什'));
  return {active, counts, cost, holders, slots};
}

function solveBoards(champs, traits, options = {}) {
  const {
    level = 7, emblems = [], include = [], exclude = [], noUnlock = false,
    maxCost = 7, stars = {}, target = 0
  } = options;
  const size = Number(level);
  const locked = new Set(include);
  const banned = new Set(exclude);
  // Baron needs two slots and contributes only a unique trait. Allow a player
  // to lock him in, but don't spend two slots on him to extend the ladder.
  const unitLimit = size - Number(locked.has('巴龍納什'));
  if (!Number.isInteger(size) || size < 1 || size > 10 || locked.size > unitLimit) return [];
  if (!locked.has('巴龍納什')) banned.add('巴龍納什');

  const ordinary = traits.filter(trait => !trait.unique && trait.steps?.length);
  const traitIndex = new Map(ordinary.map((trait, index) => [trait.name, index]));
  const thresholds = ordinary.map(trait => Number(trait.steps[0]));
  // Set 19.2 shop odds. Locked units may already have come from loot.
  const shopLimit = size >= 7 ? 7 : Math.min(4, Math.max(1, size - 1));
  const roster = champs
    .filter(champ => {
      const levelGate = champ.minLevel || Number(/等級\s*(\d+)/.exec(champ.unlock)?.[1]) || 0;
      return levelGate <= size && !banned.has(champ.name) && champ.cost <= maxCost
        && (champ.cost <= shopLimit || locked.has(champ.name))
        && (!noUnlock || !champ.unlock);
    })
    .map(champ => {
      const links = [];
      let potential = 0;
      for (const name of new Set(champ.traits)) {
        const index = traitIndex.get(name);
        if (index === undefined) continue;
        const weight = name === 'K/DA' ? ladderStarCount(champ.name, stars) : 1;
        links.push({index, weight});
        potential += Math.min(1, weight / thresholds[index]);
      }
      // Prefer units that are reachable early if several boards meet the goal.
      const penalty = Number(champ.cost) + (champ.unlock ? 1.5 : 0)
        + Math.max(0, champ.cost - 3) * 2;
      return {name: champ.name, links, potential, penalty, akali: champ.name.startsWith('阿卡莉')};
    });
  const required = roster.filter(unit => locked.has(unit.name));
  const akaliCount = required.filter(unit => unit.akali).length;
  if (akaliCount > 1 || required.length !== locked.size || roster.length < unitLimit) return [];
  const pool = roster.filter(unit => !locked.has(unit.name))
    .sort((a, b) => b.potential - a.potential || a.penalty - b.penalty);

  // Use one canonical order for each lineup. During the bounded beam search,
  // partially filled traits retain some value so linked pairs can enter together.
  const width = size >= 9 ? 1800 : 850;
  const initial = new Uint8Array(ordinary.length);
  for (const name of emblems) {
    const index = traitIndex.get(name);
    if (index !== undefined) initial[index] += name === 'K/DA' ? 2 : 1;
  }
  for (const unit of required) {
    for (const {index, weight} of unit.links) initial[index] += weight;
  }
  function progress(value, threshold) {
    if (value >= threshold) return 1;
    return value ? 0.77 * value / threshold : 0;
  }
  const initialActive = thresholds.reduce((n, needed, i) => n + Number(initial[i] >= needed), 0);
  let beam = [{selection: [], next: 0, counts: initial, active: initialActive,
    progress: 0, penalty: 0, akali: akaliCount === 1}];
  const slots = unitLimit - required.length;
  const bestFirst = (a, b) => b.score - a.score;
  // Once the goal is met, favor affordable boards over excess breakpoints.
  function finalScore(active, penalty) {
    return target > 0 && active >= target ? 10000 - penalty + active / 10 : active * 100 - penalty;
  }
  for (let depth = 1; depth <= slots; depth++) {
    const next = [];
    const last = depth === slots;
    const keep = last ? 100 : width;
    let cutoff = -Infinity;
    const limit = pool.length - (slots - depth);
    for (const board of beam) {
      for (let i = board.next; i < limit; i++) {
        const unit = pool[i];
        if (unit.akali && board.akali) continue;
        let active = board.active;
        let partial = board.progress;
        for (const {index, weight} of unit.links) {
          const before = board.counts[index];
          const need = thresholds[index];
          if (before >= need) continue;
          if (before + weight >= need) active++;
          partial += progress(before + weight, need) - progress(before, need);
        }
        const penalty = board.penalty + unit.penalty;
        const score = last ? finalScore(active, penalty) : partial - 0.022 * penalty;
        if (score <= cutoff) continue;
        const counts = board.counts.slice();
        for (const {index, weight} of unit.links) counts[index] += weight;
        next.push({selection: [...board.selection, i], next: i + 1, counts,
          active, progress: partial, penalty, score, akali: unit.akali || board.akali});
        if (next.length >= 2 * keep) {
          next.sort(bestFirst);
          next.length = keep;
          cutoff = next[keep - 1].score;
        }
      }
    }
    beam = next.sort(bestFirst).slice(0, keep);
  }
  // Recheck exact emblem placement and K/DA star levels on each finalist.
  const byName = new Map(champs.map(champ => [champ.name, champ]));
  return beam.map(board => {
    const units = [...locked, ...board.selection.map(i => pool[i].name)]
      .sort((a, b) => byName.get(a).cost - byName.get(b).cost);
    const result = countBoard(units, champs, traits, emblems, stars);
    return {units, ...result, score: finalScore(result.active.length, board.penalty)};
  }).sort(bestFirst).slice(0, 8).map(({score, ...result}) => result);
}
