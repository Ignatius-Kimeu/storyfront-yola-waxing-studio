// The "booking tray": services picked on the price list carry over to the booking page.
// Stored only in this browser (localStorage) — nothing is sent anywhere until the client taps WhatsApp.
const KEY = 'yola-cart';
const listeners = new Set();
function read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
function write(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} listeners.forEach(f => f(v)); }
export const cart = {
  all: read,
  has: id => read().some(x => x.id === id),
  toggle(item) { const c = read(), i = c.findIndex(x => x.id === item.id); i < 0 ? c.push(item) : c.splice(i, 1); write(c); return i < 0; },
  set: write,
  clear() { write([]); },
  on(fn) { listeners.add(fn); fn(read()); },
};
