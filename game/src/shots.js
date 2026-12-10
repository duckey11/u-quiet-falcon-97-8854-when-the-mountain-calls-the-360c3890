// shots.js — the deterministic screenshot scenes behind ?shot=start|encounter|return|end.
// Each one plays the real rules forward from a fresh seeded state (or stages
// a real state by hand), so the frame is what the game really looks like and
// the same seed always gives the same frame.

import { applyPassChange, createState, pushLog } from './world.js';

function giveAllGear(state) {
  for (const id of ['torch', 'rope', 'coat', 'charm']) {
    if (!state.gear.includes(id)) state.gear.push(id);
  }
  state.items = state.items.filter((it) => it.kind !== 'gear');
}

export function stageShot(name, state) {
  if (name === 'encounter') {
    state.phase = 'play';
    giveAllGear(state);
    // Put a wolf right beside the adventurer, on open ground.
    const wolf = state.enemies.find((e) => e.kind === 'wolf');
    wolf.x = state.player.x + 1;
    wolf.y = state.player.y;
    wolf.hp = 6;
    state.log.length = 0;
    pushLog(state, 'A Grey Wolf blocks the trail, teeth bared.');
    pushLog(state, 'Bump into it to ATTACK, press F to FLARE your torch, or step back to RETREAT.');
    pushLog(state, 'Your torch, rope, coat and charm are ready.');
    return;
  }
  if (name === 'return') {
    state.phase = 'play';
    giveAllGear(state);
    state.questDone = true;
    state.log.length = 0;
    pushLog(state, state.quest.doneText);
    applyPassChange(state);
    // Midway home, in the changed pass: the trail behind is buried, the
    // river ahead is frozen, and the beasts have moved on.
    state.player.x = 32;
    state.player.y = 12;
    state.turns = 47;
    state.kills = 2;
    state.regionReached = 9;
    return;
  }
  if (name === 'end') {
    giveAllGear(state);
    state.questDone = true;
    state.player.x = state.start.x;
    state.player.y = state.start.y;
    state.turns = 83;
    state.kills = 3;
    state.regionReached = 9;
    state.phase = 'end';
    state.outcome = {
      won: true,
      cause: 'Quest complete, home safe.',
      seed: state.seed,
      region: 1,
      regionReached: 9,
      gear: [...state.gear],
      turns: 83,
      kills: 3,
      quest: state.quest.verb,
    };
    return;
  }
  // 'start' and anything else: the title screen, untouched.
  state.phase = 'title';
}
