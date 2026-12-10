// config.js — every tunable constant of When the Mountain Calls in one place.
// Nothing here reads the network, the environment or any secret: plain values only.

export const MAP_W = 64;
export const MAP_H = 26;

// The pass is a 3x3 grid of regions; region number = column + 3 * row + 1.
export const REGION_COLS = 3;
export const REGION_ROWS = 3;

export const REGION_NAMES = [
  'Trailhead Meadow',
  'Pinewood Rise',
  'Scree Slope',
  'Frozen Falls',
  'Dark Hollow',
  'Windcut Ridge',
  'Old Shrine',
  'The Summit',
  'Beast Hollow',
];

// Tiles. '.' and ',' are open ground; '#' and 'T' block; '~', '=', '*' and 'c'
// are hazards that gear opens; '&' and 'R' are quest shrines.
export const TILE = {
  ROCK: '#',
  TRAIL: '.',
  MEADOW: ',',
  PINE: 'T',
  RIVER: '~',
  CLIFF: '=',
  BLIZZARD: '*',
  CAVE: 'c',
  CURSE_SHRINE: '&',
  RELIC_SHRINE: 'R',
};

// Gear: id, map glyph, display name, the hazard it opens, one-line use text.
export const GEAR = {
  torch: { glyph: 't', name: 'Torch', opens: 'cave', use: 'lights the Dark Hollow' },
  rope: { glyph: 'r', name: 'Rope', opens: 'cliff', use: 'spans the cliff gap' },
  coat: { glyph: 'w', name: 'Warm Coat', opens: 'blizzard', use: 'shrugs off the blizzard' },
  charm: { glyph: 'a', name: 'Charm', opens: 'curse', use: 'breaks the curse' },
};

// Hazards, in the order the trail meets them: what blocks, what opens it,
// and the message shown when the player lacks the gear.
export const HAZARDS = {
  cave: { need: 'torch', blocked: 'Darkness swallows the cave mouth. You need a Torch.' },
  cliff: { need: 'rope', blocked: 'A sheer cliff gap. You need a Rope to cross.' },
  blizzard: { need: 'coat', blocked: 'A howling blizzard. You need a Warm Coat.' },
  curse: { need: 'charm', blocked: 'The shrine curses you back. You need a Charm.' },
};

// The three quests. Each seed picks exactly one; the clue names the true region.
export const QUESTS = [
  {
    id: 'relic',
    verb: 'Recover the Relic',
    targetRegion: 9,
    targetName: 'the Sun Relic',
    clue: 'A shepherd saw gold glint at the Beast Hollow, region 9. The relic waits there.',
    doneText: 'You lift the Sun Relic. It hums against the cold.',
  },
  {
    id: 'curse',
    verb: 'Break the Curse',
    targetRegion: 7,
    targetName: 'the black shrine',
    clue: 'The hermit whispers: the curse roots at the black shrine, region 7. Only a charm breaks it.',
    doneText: 'The charm flares. The curse unravels like smoke.',
  },
  {
    id: 'beast',
    verb: 'Drive Out the Beast',
    targetRegion: 9,
    targetName: 'the Hollow Beast',
    clue: 'Fresh tracks lead to the Beast Hollow, region 9. The beast dens there.',
    doneText: 'The Hollow Beast falls. The pass breathes again.',
  },
];

// Enemies: glyph, name, hit points, damage die (1 + roll), chase radius.
export const ENEMIES = {
  wolf: { glyph: 'w', name: 'Grey Wolf', hp: 6, dmg: 2, chase: 7 },
  bear: { glyph: 'b', name: 'Cave Bear', hp: 9, dmg: 3, chase: 5 },
  spirit: { glyph: 's', name: 'Mountain Spirit', hp: 5, dmg: 2, chase: 8 },
  beast: { glyph: 'B', name: 'Hollow Beast', hp: 12, dmg: 3, chase: 9 },
};

export const PLAYER_MAX_HP = 20;
export const PLAYER_DMG = 3; // + 0..2 rolled
export const HERB_HEAL = 6;

export const CREDIT_LINE = 'Art: original ASCII, no external assets';
