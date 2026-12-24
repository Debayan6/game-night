// h('button', { class: 'big', onclick }, 'Go') builds an element.
// Text always goes in as text, so a player's name can never inject HTML.
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'style') el.style.cssText = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(3).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

// Replace the contents of `root`, keeping keyboard focus on the element with
// the same data-key, or moving it to the one marked data-autofocus.
export function render(root, ...nodes) {
  const active = root.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  root.replaceChildren(...nodes.flat(3).filter(Boolean));
  const again = active && root.querySelector(`[data-key="${CSS.escape(active)}"]:not(:disabled)`);
  (again || root.querySelector('[data-autofocus]:not(:disabled)'))?.focus({ preventScroll: true });
}

// "n = 2" set the way a maths book would.
export const math = (text) => h('span', { class: 'math' }, text);
