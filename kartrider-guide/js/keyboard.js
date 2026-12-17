// Normalize physical KeyboardEvent.key into canonical KartRider control keys
export function normalizeKey(event) {
  const k = event.key;
  if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowRight') {
    return k;
  }
  if (k === 'Shift') return 'Shift';
  if (k === 'Control') return 'Control';
  if (k === 'r' || k === 'R') return 'r';
  return null;
}

export const KEY_DISPLAY = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Shift: 'Shift',
  Control: 'Ctrl',
  r: 'R'
};

export class KeyboardTracker {
  constructor() {
    this.pressed = new Set();
    this.listeners = new Set();
    this.keycaps = new Map();

    document.querySelectorAll('#virtual-keyboard .keycap[data-key]').forEach((el) => {
      this.keycaps.set(el.dataset.key, el);
    });
    this.statusEl = document.getElementById('active-keys-text');

    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
    window.addEventListener('blur', () => this.clearAll());
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  handleKeyDown(e) {
    const key = normalizeKey(e);
    if (!key) return;

    // Prevent page scrolling with arrow keys while practicing
    if (key.startsWith('Arrow')) {
      e.preventDefault();
    }

    if (e.repeat) return;

    this.pressed.add(key);
    this.updateDock();
    this.listeners.forEach((fn) => fn('down', key, performance.now()));
  }

  handleKeyUp(e) {
    const key = normalizeKey(e);
    if (!key) return;

    this.pressed.delete(key);
    this.updateDock();
    this.listeners.forEach((fn) => fn('up', key, performance.now()));
  }

  clearAll() {
    this.pressed.clear();
    this.updateDock();
  }

  updateDock() {
    this.keycaps.forEach((el, k) => {
      el.classList.toggle('pressed', this.pressed.has(k));
    });

    if (this.statusEl) {
      if (this.pressed.size === 0) {
        this.statusEl.textContent = '目前無按鍵';
      } else {
        const list = Array.from(this.pressed).map((k) => KEY_DISPLAY[k] || k);
        this.statusEl.textContent = `按住中: ${list.join(' + ')}`;
      }
    }
  }
}
