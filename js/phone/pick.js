import { h } from '../dom.js';

// A list of people (or things) to tap. `chosen` is the id picked so far.
export const pickList = (items, chosen, onpick, { locked = false, cls = '' } = {}) => h('div', { class: `pick-list ${cls}` },
  items.map((item) => h('button', {
    type: 'button', 'data-key': `pick-${item.id}`, 'aria-pressed': String(chosen === item.id), disabled: locked || item.disabled,
    onclick: () => onpick(item.id),
  }, h('span', {}, item.name), item.note && h('small', {}, item.note))));
