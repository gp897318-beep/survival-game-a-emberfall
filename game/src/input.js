// EMBERFALL ISLE — input.js
// One clear job: keyboard + mouse state, nothing else.
export function createInput() {
  const keys = {};
  const listeners = [];
  function down(e) {
    keys[e.code] = true;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    for (const fn of listeners) fn('down', e.code);
  }
  function up(e) { keys[e.code] = false; for (const fn of listeners) fn('up', e.code); }
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return {
    keys,
    onEvent(fn) { listeners.push(fn); },
    pressed(code) { return !!keys[code]; },
  };
}
