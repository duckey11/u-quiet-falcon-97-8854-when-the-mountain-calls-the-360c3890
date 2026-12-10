// input.js — keyboard input only. One keypress is one turn: the handler
// translates keys into actions and hands them to the game; it never moves
// the player itself. Arrow keys, WASD, HJKL and QEZC diagonals all work.

const MOVES = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
  KeyH: [-1, 0],
  KeyJ: [0, 1],
  KeyK: [0, -1],
  KeyL: [1, 0],
  KeyQ: [-1, -1],
  KeyE: [1, -1],
  KeyZ: [-1, 1],
  KeyC: [1, 1],
};

const CONFIRM = new Set(['Enter', 'Space']);
const WAIT = new Set(['KeyX', 'Period']);
const FLARE = new Set(['KeyF']);

/**
 * Attach the keyboard. `handlers` is { move(dx, dy), confirm(), wait(), flare() }.
 * Returns a function that detaches the listener.
 */
export function attachInput(handlers) {
  function onKey(event) {
    if (event.repeat) return;
    if (MOVES[event.code]) {
      const [dx, dy] = MOVES[event.code];
      event.preventDefault();
      handlers.move(dx, dy);
      return;
    }
    if (CONFIRM.has(event.code)) {
      event.preventDefault();
      handlers.confirm();
      return;
    }
    if (WAIT.has(event.code)) {
      handlers.wait();
      return;
    }
    if (FLARE.has(event.code)) {
      handlers.flare();
    }
  }
  window.addEventListener('keydown', onKey);
  return () => window.removeEventListener('keydown', onKey);
}
