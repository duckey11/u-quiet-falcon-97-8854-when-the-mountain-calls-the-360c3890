// world.js — the game's rules and state, with no drawing and no browser in it.
// A state is built from a seed, then advanced one keyboard turn at a time:
// the player acts, the beasts act, and the pass may change behind the player.
// Pure logic, so the same file can be driven headless for playtests.

import {
  ENEMIES,
  GEAR,
  HAZARDS,
  HERB_HEAL,
  MAP_H,
  MAP_W,
  PLAYER_DMG,
  PLAYER_MAX_HP,
  QUESTS,
  REGION_COLS,
  REGION_NAMES,
  REGION_ROWS,
  TILE,
} from './config.js';
import { createRandom, hashSeed } from './random.js';

export { REGION_NAMES };

const DIRS = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
];

function regionSize() {
  return { w: MAP_W / REGION_COLS, h: MAP_H / REGION_ROWS };
}

export function regionOf(x, y) {
  const { w, h } = regionSize();
  const col = Math.min(REGION_COLS - 1, Math.floor(x / w));
  const row = Math.min(REGION_ROWS - 1, Math.floor(y / h));
  return row * REGION_COLS + col + 1;
}

export function regionCenter(n) {
  const { w, h } = regionSize();
  const col = (n - 1) % REGION_COLS;
  const row = Math.floor((n - 1) / REGION_COLS);
  return {
    x: Math.floor((col + 0.5) * w),
    y: Math.floor((row + 0.5) * h),
  };
}

function carveLine(map, x0, y0, x1, y1, ch) {
  let x = x0;
  let y = y0;
  while (x !== x1) {
    map[y][x] = ch;
    x += Math.sign(x1 - x);
  }
  while (y !== y1) {
    map[y][x] = ch;
    y += Math.sign(y1 - y);
  }
  map[y][x] = ch;
}

function carveRoom(map, cx, cy, rw, rh, ch) {
  for (let y = cy - rh; y <= cy + rh; y += 1) {
    for (let x = cx - rw; x <= cx + rw; x += 1) {
      if (x > 0 && x < MAP_W - 1 && y > 0 && y < MAP_H - 1) map[y][x] = ch;
    }
  }
}

function trailTiles(map) {
  const out = [];
  for (let y = 1; y < MAP_H - 1; y += 1) {
    for (let x = 1; x < MAP_W - 1; x += 1) {
      if (map[y][x] === TILE.TRAIL) out.push({ x, y });
    }
  }
  return out;
}

function freeSpotNear(rng, map, cx, cy, taken) {
  for (let tries = 0; tries < 40; tries += 1) {
    const x = cx + rng.int(-4, 4);
    const y = cy + rng.int(-2, 2);
    if (x < 1 || x >= MAP_W - 1 || y < 1 || y >= MAP_H - 1) continue;
    if (map[y][x] !== TILE.TRAIL && map[y][x] !== TILE.MEADOW) continue;
    if (taken.some((t) => t.x === x && t.y === y)) continue;
    return { x, y };
  }
  return { x: cx, y: cy };
}

// ---- building ---------------------------------------------------------------

export function createState(seedText) {
  const seed = String(seedText);
  const rng = createRandom(seed);
  const quest = QUESTS[hashSeed(seed) % QUESTS.length];

  // Base ground: meadow inside a ring of rock, with scattered rock and pine.
  const map = [];
  for (let y = 0; y < MAP_H; y += 1) {
    const row = [];
    for (let x = 0; x < MAP_W; x += 1) {
      if (x === 0 || y === 0 || x === MAP_W - 1 || y === MAP_H - 1) row.push(TILE.ROCK);
      else if (rng.next() < 0.05) row.push(TILE.ROCK);
      else if (rng.next() < 0.06) row.push(TILE.PINE);
      else row.push(TILE.MEADOW);
    }
    map.push(row);
  }

  // The river of Frozen Falls, crossed only by the trail bridge.
  for (let x = 2; x < MAP_W - 2; x += 1) map[11][x] = TILE.RIVER;

  // One trail snakes through all nine regions: 1 2 3, then 6 5 4, then 7 8 9.
  const order = [1, 2, 3, 6, 5, 4, 7, 8, 9];
  const centers = order.map((n) => regionCenter(n));
  for (const c of centers) carveRoom(map, c.x, c.y, 1, 1, TILE.TRAIL);
  for (let i = 0; i < centers.length - 1; i += 1) {
    carveLine(map, centers[i].x, centers[i].y, centers[i + 1].x, centers[i + 1].y, TILE.TRAIL);
  }

  // The cliff wall: a sheer face between the west and east halves of the pass.
  // Only the trail gaps cross it, and only with a rope.
  for (let y = 1; y < MAP_H - 1; y += 1) {
    if (map[y][43] === TILE.TRAIL) map[y][43] = TILE.CLIFF;
    else map[y][43] = TILE.ROCK;
  }

  // The Dark Hollow: a cave room astride the trail in region 5.
  // Its floor is cave ground: only a torch lets you cross it.
  const cave = regionCenter(5);
  carveRoom(map, cave.x, cave.y, 4, 2, TILE.CAVE);
  for (let y = cave.y - 3; y <= cave.y + 3; y += 1) {
    map[y][cave.x - 5] = TILE.ROCK;
    map[y][cave.x + 5] = TILE.ROCK;
  }
  map[cave.y][cave.x - 5] = TILE.CAVE;
  map[cave.y][cave.x + 5] = TILE.CAVE;

  // The blizzard band across the trail in region 8.
  const bliz = regionCenter(8);
  for (let y = bliz.y - 1; y <= bliz.y; y += 1) {
    for (let x = bliz.x - 6; x <= bliz.x + 6; x += 1) {
      if (map[y][x] === TILE.TRAIL) map[y][x] = TILE.BLIZZARD;
    }
  }

  // Quest shrines.
  const relicSpot = regionCenter(9);
  const curseSpot = regionCenter(7);
  if (quest.id === 'relic') map[relicSpot.y][relicSpot.x] = TILE.RELIC_SHRINE;
  if (quest.id === 'curse') map[curseSpot.y][curseSpot.x] = TILE.CURSE_SHRINE;

  const start = regionCenter(1);
  const state = {
    seed,
    quest,
    questDone: false,
    map,
    changed: [],
    frozen: false,
    passChanged: false,
    player: { x: start.x, y: start.y, hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP },
    start: { x: start.x, y: start.y },
    gear: [],
    enemies: [],
    items: [],
    turns: 0,
    kills: 0,
    regionReached: 1,
    log: [],
    phase: 'title',
    outcome: null,
    cause: '',
  };

  // Gear, laid on the trail before the hazard each one opens. The rope must
  // sit west of the cliff wall (regions 1-2): the wall is crossed three times
  // on the trail, and no crossing works without it.
  const gearSpots = [
    { id: 'rope', region: 1 },
    { id: 'torch', region: 2 },
    { id: 'charm', region: 5 },
    { id: 'coat', region: 6 },
  ];
  const taken = [start];
  for (const g of gearSpots) {
    const c = regionCenter(g.region);
    const spot = freeSpotNear(rng, map, c.x, c.y, taken);
    taken.push(spot);
    state.items.push({ kind: 'gear', id: g.id, x: spot.x, y: spot.y });
  }

  // Herbs that mend wounds.
  for (let i = 0; i < 3; i += 1) {
    const c = regionCenter(rng.pick([2, 4, 6, 7]));
    const spot = freeSpotNear(rng, map, c.x, c.y, taken);
    taken.push(spot);
    state.items.push({ kind: 'herb', x: spot.x, y: spot.y });
  }

  // Beasts in the wild regions.
  const beastPlan = [
    { kind: 'wolf', region: 3 },
    { kind: 'wolf', region: 5 },
    { kind: 'wolf', region: 7 },
    { kind: 'bear', region: 4 },
    { kind: 'bear', region: 8 },
    { kind: 'spirit', region: 6 },
    { kind: 'spirit', region: 9 },
  ];
  for (const b of beastPlan) {
    const c = regionCenter(b.region);
    const spot = freeSpotNear(rng, map, c.x, c.y, taken);
    taken.push(spot);
    const def = ENEMIES[b.kind];
    state.enemies.push({ kind: b.kind, name: def.name, glyph: def.glyph, x: spot.x, y: spot.y, hp: def.hp });
  }
  if (quest.id === 'beast') {
    const def = ENEMIES.beast;
    state.enemies.push({
      kind: 'beast', name: def.name, glyph: def.glyph,
      x: relicSpot.x, y: relicSpot.y + 1, hp: def.hp, questTarget: true,
    });
  }

  pushLog(state, `Seed ${seed}. Quest: ${quest.verb}.`);
  pushLog(state, `Clue: ${quest.clue}`);
  pushLog(state, 'The mountain calls. Press Enter to begin.');
  return state;
}

// ---- helpers ----------------------------------------------------------------

export function tileAt(state, x, y) {
  if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return TILE.ROCK;
  return state.map[y][x];
}

export function hasGear(state, id) {
  return state.gear.includes(id);
}

export function pushLog(state, msg) {
  state.log.push(msg);
  if (state.log.length > 6) state.log.shift();
}

function hazardOf(tile) {
  if (tile === TILE.CAVE) return 'cave';
  if (tile === TILE.CLIFF) return 'cliff';
  if (tile === TILE.BLIZZARD) return 'blizzard';
  if (tile === TILE.CURSE_SHRINE) return 'curse';
  return null;
}

function enemyAt(state, x, y) {
  return state.enemies.find((e) => e.x === x && e.y === y && e.hp > 0) ?? null;
}

export function canEnter(state, x, y) {
  const tile = tileAt(state, x, y);
  if (tile === TILE.ROCK || tile === TILE.PINE) return { ok: false, reason: '' };
  if (tile === TILE.RIVER) {
    return state.frozen
      ? { ok: true }
      : { ok: false, reason: 'The river runs too fast to wade.' };
  }
  const hazard = hazardOf(tile);
  if (hazard) {
    const need = HAZARDS[hazard].need;
    if (!hasGear(state, need)) return { ok: false, reason: HAZARDS[hazard].blocked };
  }
  return { ok: true };
}

function damagePlayer(state, amount, cause) {
  state.player.hp -= amount;
  state.cause = cause;
  if (state.player.hp <= 0) {
    state.player.hp = 0;
    endRun(state, false, cause);
  }
}

function endRun(state, won, cause) {
  state.phase = 'end';
  state.outcome = {
    won,
    cause: won ? 'Quest complete, home safe.' : cause,
    seed: state.seed,
    region: regionOf(state.player.x, state.player.y),
    regionReached: state.regionReached,
    gear: [...state.gear],
    turns: state.turns,
    kills: state.kills,
    quest: state.quest.verb,
  };
}

// ---- the pass changes behind you -------------------------------------------

export function applyPassChange(state) {
  if (state.passChanged) return;
  state.passChanged = true;
  const rng = createRandom(`${state.seed}:return`);

  // A landslide buries the old trail in the west.
  const trail = trailTiles(state.map).filter((t) => regionOf(t.x, t.y) <= 3);
  for (let i = 0; i < 6 && trail.length > 0; i += 1) {
    const pick = trail.splice(rng.int(0, trail.length - 1), 1)[0];
    state.map[pick.y][pick.x] = TILE.ROCK;
    state.changed.push({ x: pick.x, y: pick.y, kind: 'landslide' });
  }

  // A new gap opens in the rock: a shortcut through region 6.
  const shortcut = regionCenter(6);
  let opened = 0;
  for (let y = shortcut.y - 2; y <= shortcut.y + 2 && opened < 4; y += 1) {
    for (let x = shortcut.x - 3; x <= shortcut.x + 3 && opened < 4; x += 1) {
      if (state.map[y][x] === TILE.ROCK && tileAt(state, x + 1, y) === TILE.TRAIL) {
        state.map[y][x] = TILE.TRAIL;
        state.changed.push({ x, y, kind: 'shortcut' });
        opened += 1;
      }
    }
  }

  // The river freezes solid.
  for (let y = 0; y < MAP_H; y += 1) {
    for (let x = 0; x < MAP_W; x += 1) {
      if (state.map[y][x] === TILE.RIVER) {
        state.map[y][x] = TILE.TRAIL;
        state.changed.push({ x, y, kind: 'frozen' });
      }
    }
  }
  state.frozen = true;

  // The beasts have moved on.
  for (const e of state.enemies) {
    if (e.hp <= 0) continue;
    const c = regionCenter(rng.int(1, 9));
    const spot = freeSpotNear(rng, state.map, c.x, c.y, [{ x: state.player.x, y: state.player.y }]);
    e.x = spot.x;
    e.y = spot.y;
  }

  pushLog(state, 'THE PASS HAS CHANGED: a landslide buries the old trail.');
  pushLog(state, 'A new gap opens in the rock. The river freezes solid.');
  pushLog(state, 'The beasts have moved on. Head home, region 1.');
}

// ---- turns ------------------------------------------------------------------

function afterPlayerStep(state) {
  const p = state.player;
  const region = regionOf(p.x, p.y);
  if (region > state.regionReached) {
    state.regionReached = region;
    pushLog(state, `Region ${region}: ${REGION_NAMES[region - 1]}.`);
  }
  const tile = tileAt(state, p.x, p.y);
  if (tile === TILE.RELIC_SHRINE && state.quest.id === 'relic' && !state.questDone) {
    state.map[p.y][p.x] = TILE.TRAIL;
    state.questDone = true;
    pushLog(state, state.quest.doneText);
    applyPassChange(state);
  } else if (tile === TILE.CURSE_SHRINE && state.quest.id === 'curse' && !state.questDone) {
    state.map[p.y][p.x] = TILE.TRAIL;
    state.questDone = true;
    pushLog(state, state.quest.doneText);
    applyPassChange(state);
  }
  if (state.questDone && p.x === state.start.x && p.y === state.start.y && state.phase === 'play') {
    endRun(state, true, '');
  }
}

function enemyTurn(state) {
  if (state.phase !== 'play') return;
  const rng = createRandom(`${state.seed}:${state.turns}:foe`);
  for (const e of state.enemies) {
    if (e.hp <= 0 || state.phase !== 'play') continue;
    const p = state.player;
    const dist = Math.abs(e.x - p.x) + Math.abs(e.y - p.y);
    if (dist === 1) {
      const def = ENEMIES[e.kind];
      const dmg = 1 + rng.int(0, def.dmg - 1);
      pushLog(state, `${e.name} hits you for ${dmg}.`);
      damagePlayer(state, dmg, `Slain by a ${e.name} in region ${regionOf(p.x, p.y)}.`);
      continue;
    }
    const def = ENEMIES[e.kind];
    let step = null;
    if (dist <= def.chase) {
      const options = DIRS.map((d) => ({ dx: d.dx, dy: d.dy }))
        .filter((d) => {
          const nx = e.x + d.dx;
          const ny = e.y + d.dy;
          return canEnter(state, nx, ny).ok && !enemyAt(state, nx, ny) && !(nx === p.x && ny === p.y);
        })
        .sort((a, b) => {
          const da = Math.abs(e.x + a.dx - p.x) + Math.abs(e.y + a.dy - p.y);
          const db = Math.abs(e.x + b.dx - p.x) + Math.abs(e.y + b.dy - p.y);
          return da - db;
        });
      step = options[0] ?? null;
    } else if (rng.chance(0.5)) {
      const d = DIRS[rng.int(0, 3)];
      const nx = e.x + d.dx;
      const ny = e.y + d.dy;
      if (canEnter(state, nx, ny).ok && !enemyAt(state, nx, ny) && !(nx === p.x && ny === p.y)) {
        step = d;
      }
    }
    if (step) {
      e.x += step.dx;
      e.y += step.dy;
    }
  }
}

function attackEnemy(state, foe) {
  const rng = createRandom(`${state.seed}:${state.turns}:hit`);
  const dmg = PLAYER_DMG + rng.int(0, 2);
  foe.hp -= dmg;
  pushLog(state, `You strike the ${foe.name} for ${dmg}.`);
  if (foe.hp <= 0) {
    foe.hp = 0;
    state.kills += 1;
    pushLog(state, `The ${foe.name} falls.`);
    if (foe.questTarget && state.quest.id === 'beast' && !state.questDone) {
      state.questDone = true;
      pushLog(state, state.quest.doneText);
      applyPassChange(state);
    }
  }
}

export function playerMove(state, dx, dy) {
  if (state.phase !== 'play') return;
  const p = state.player;
  const nx = p.x + dx;
  const ny = p.y + dy;
  const foe = enemyAt(state, nx, ny);
  if (foe) {
    attackEnemy(state, foe);
    state.turns += 1;
    enemyTurn(state);
    return;
  }
  const enter = canEnter(state, nx, ny);
  if (!enter.ok) {
    if (enter.reason) pushLog(state, enter.reason);
    return;
  }
  p.x = nx;
  p.y = ny;
  state.turns += 1;

  // Pick up what lies here.
  const itemIndex = state.items.findIndex((it) => it.x === nx && it.y === ny);
  if (itemIndex !== -1) {
    const item = state.items[itemIndex];
    state.items.splice(itemIndex, 1);
    if (item.kind === 'gear') {
      state.gear.push(item.id);
      pushLog(state, `Picked up: ${GEAR[item.id].name} — it ${GEAR[item.id].use}.`);
    } else {
      p.hp = Math.min(p.maxHp, p.hp + HERB_HEAL);
      pushLog(state, `You eat a mountain herb. +${HERB_HEAL} HP.`);
    }
  }

  afterPlayerStep(state);
  enemyTurn(state);
}

export function waitTurn(state) {
  if (state.phase !== 'play') return;
  state.turns += 1;
  pushLog(state, 'You hold still, listening to the wind pick through the pines.');
  enemyTurn(state);
}

export function flareTorch(state) {
  if (state.phase !== 'play') return;
  if (!hasGear(state, 'torch')) {
    pushLog(state, 'You have no torch to flare.');
    return;
  }
  const p = state.player;
  const foe = state.enemies.find(
    (e) => e.hp > 0 && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1,
  );
  if (!foe) {
    pushLog(state, 'No beast close enough to scare.');
    return;
  }
  // The beast flees three steps from the flame.
  for (let i = 0; i < 3; i += 1) {
    const away = DIRS.map((d) => ({ dx: d.dx, dy: d.dy }))
      .filter((d) => {
        const nx = foe.x + d.dx;
        const ny = foe.y + d.dy;
        return canEnter(state, nx, ny).ok && !enemyAt(state, nx, ny);
      })
      .sort((a, b) => {
        const da = Math.abs(foe.x + a.dx - p.x) + Math.abs(foe.y + a.dy - p.y);
        const db = Math.abs(foe.x + b.dx - p.x) + Math.abs(foe.y + b.dy - p.y);
        return db - da;
      })[0];
    if (!away) break;
    foe.x += away.dx;
    foe.y += away.dy;
  }
  pushLog(state, `Torch flare! The ${foe.name} flees into the dark.`);
  state.turns += 1;
  enemyTurn(state);
}

export function adjacentFoe(state) {
  const p = state.player;
  return state.enemies.find(
    (e) => e.hp > 0 && Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1,
  ) ?? null;
}
