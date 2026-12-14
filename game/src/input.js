// Keyboard and pointer input. Held presses (the rod, the reel) are read every frame; one-shot
// presses (cast, hook, panels, digits) are queued and taken once, so a press between two frames
// is never lost and never counted twice.

export const NO_ACTIONS = Object.freeze({
  confirm: false,
  pause: false,
  shop: false,
  journal: false,
  ledger: false,
  travel: false,
  mute: false,
  cycle: false,
  up: false,
  down: false,
  left: false,
  right: false,
  digit: 0,
});

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['Escape', 'KeyP']);
const SHOP = new Set(['KeyB']);
const JOURNAL = new Set(['KeyJ']);
const LEDGER = new Set(['KeyK']);
const TRAVEL = new Set(['KeyT']);
const MUTE = new Set(['KeyM']);
const CYCLE = new Set(['KeyQ']);

export function createInput(target) {
  let down = false;
  let actions = { ...NO_ACTIONS };

  function queue(change) {
    actions = { ...actions, ...change };
  }

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') event.preventDefault();
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) queue({ confirm: true });
      down = true;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) queue({ pause: true });
    } else if (SHOP.has(event.code)) {
      if (!event.repeat) queue({ shop: true });
    } else if (JOURNAL.has(event.code)) {
      if (!event.repeat) queue({ journal: true });
    } else if (LEDGER.has(event.code)) {
      if (!event.repeat) queue({ ledger: true });
    } else if (TRAVEL.has(event.code)) {
      if (!event.repeat) queue({ travel: true });
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) queue({ mute: true });
    } else if (CYCLE.has(event.code)) {
      if (!event.repeat) queue({ cycle: true });
    } else if (event.code === 'ArrowUp' || event.code === 'KeyW') {
      if (!event.repeat) queue({ up: true });
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      if (!event.repeat) queue({ down: true });
    } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      if (!event.repeat) queue({ left: true });
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      if (!event.repeat) queue({ right: true });
    } else if (/^Digit[1-9]$/.test(event.code)) {
      if (!event.repeat) queue({ digit: Number(event.code.slice(5)) });
    }
  });
  window.addEventListener('keyup', (event) => {
    if (CONFIRM.has(event.code)) down = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    down = false;
  });
  target.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    down = true;
    queue({ confirm: true });
  });
  window.addEventListener('pointerup', () => {
    down = false;
  });

  return {
    /** Whether the cast/reel button is held this frame. */
    isDown() {
      return down;
    },
    /** The one-shot presses since the last call. */
    takeActions() {
      const taken = actions;
      actions = { ...NO_ACTIONS };
      return taken;
    },
  };
}
