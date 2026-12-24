// Arrow keys move focus to the nearest button in that direction. Enter and
// Space then work by themselves, because everything selectable is a <button>.
const DIRS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

// `key` is an arrow key's name. Returns whether the event was one of ours.
export function moveFocus(event) {
  const dir = DIRS[event.key];
  if (!dir) return false;
  // Left and right move a slider that has focus.
  if (dir[0] && document.activeElement?.type === 'range') return true;
  event.preventDefault?.();
  const root = document.querySelector('.dialog') ?? document.body;
  const items = [...root.querySelectorAll('button:not(:disabled), a[href], input')].filter((el) => el.offsetParent && el.tabIndex >= 0);
  const from = items.includes(document.activeElement) ? document.activeElement : null;
  if (!from) {
    (items.find((el) => 'autofocus' in el.dataset) ?? items[0])?.focus();
    return true;
  }
  const a = from.getBoundingClientRect();
  let best = null;
  let bestScore = Infinity;
  for (const el of items) {
    if (el === from) continue;
    const b = el.getBoundingClientRect();
    // Distance between facing edges, plus a penalty for being off to the side.
    const along = dir[0] ? (dir[0] > 0 ? b.left - a.right : a.left - b.right) : (dir[1] > 0 ? b.top - a.bottom : a.top - b.bottom);
    if (along < -4) continue;
    const side = dir[0]
      ? Math.max(0, b.top - a.bottom, a.top - b.bottom) * 3 + Math.abs(b.top + b.bottom - a.top - a.bottom) / 8
      : Math.max(0, b.left - a.right, a.left - b.right) * 3 + Math.abs(b.left + b.right - a.left - a.right) / 8;
    if (along + side < bestScore) { bestScore = along + side; best = el; }
  }
  best?.focus();
  return true;
}
