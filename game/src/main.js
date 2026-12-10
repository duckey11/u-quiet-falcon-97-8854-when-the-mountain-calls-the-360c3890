// main.js — boot and the turn loop. The game is turn-based: every keypress
// is one turn (the player acts, then the beasts act), and the renderer paints
// what is there. Screens: title, play, end.
//
// ?seed=N fixes the mountain. ?shot=start|encounter|return|end (with &seed=N)
// stages that scene instead of starting the loop, paints it, and sets
// window.__shotReady for a screenshot.

import { createState, flareTorch, playerMove, waitTurn } from './world.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');
const seed = seedParam === null || seedParam === ''
  ? String(Math.floor(Math.random() * 1000000))
  : seedParam;

const root = document.getElementById('screen');
const status = document.getElementById('status');
let state = createState(seed);

function announce(message) {
  status.textContent = message;
}

function draw() {
  render(state, root);
  if (state.phase === 'end' && state.outcome) {
    announce(state.outcome.won
      ? `Victory. ${state.outcome.quest}. Seed ${state.seed}.`
      : `You died. ${state.outcome.cause}`);
  }
}

function restart() {
  state = createState(seed);
  state.phase = 'play';
  draw();
  announce(`Climbing again. Quest: ${state.quest.verb}.`);
}

if (shot) {
  stageShot(shot, state);
  draw();
  window.__shotReady = true;
} else {
  draw();
  announce('When the Mountain Calls. Press Enter to climb.');
  attachInput({
    move(dx, dy) {
      if (state.phase !== 'play') return;
      playerMove(state, dx, dy);
      draw();
    },
    confirm() {
      if (state.phase === 'title') {
        state.phase = 'play';
        state.log.length = 0;
        state.log.push(`Seed ${state.seed}. Quest: ${state.quest.verb}.`);
        state.log.push(`Clue: ${state.quest.clue}`);
        draw();
        announce(`Playing. Quest: ${state.quest.verb}.`);
      } else if (state.phase === 'end') {
        restart();
      }
    },
    wait() {
      if (state.phase !== 'play') return;
      waitTurn(state);
      draw();
    },
    flare() {
      if (state.phase !== 'play') return;
      flareTorch(state);
      draw();
    },
  });
}
