import { h } from '../../js/dom.js';

export const countText = (n) => (n === 'any' ? '∞' : String(n));

// The form where a clue-master types one word and a number. Used by Code-Namez
// and Code-Namez Duo. `open` lists the words still on the grid.
export function clueForm({ id, open, send }) {
  let n = null;
  const input = h('input', { id: 'clue', maxlength: 20, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done' });
  const error = h('p', { class: 'error', role: 'alert' });
  const numbers = h('div', { class: 'sc-numbers', role: 'group', 'aria-label': 'How many words' }, ['1', '2', '3', '4', '5', '6', '7', '8', '0', 'any'].map((value) => h('button', {
    type: 'button', 'aria-pressed': 'false', 'aria-label': value === 'any' ? 'unlimited' : value,
    onclick(event) { n = value; for (const b of numbers.children) b.setAttribute('aria-pressed', String(b === event.currentTarget)); },
  }, countText(value))));
  const problem = (word) => {
    if (!word) return 'Type a clue first.';
    if (/[\s|]/.test(word)) return 'One word only.';
    const clash = open.find((w) => w.toLowerCase().includes(word.toLowerCase()) || word.toLowerCase().includes(w.toLowerCase()));
    if (clash) return `Too close to ${clash}, which is on the grid.`;
    return n ? '' : 'Pick how many words it fits.';
  };
  return h('form', { class: 'sc-form', 'data-turn': id, onsubmit(event) {
    event.preventDefault();
    const word = input.value.trim();
    error.textContent = problem(word);
    if (!error.textContent) send(word, n);
  } },
  h('label', { for: 'clue' }, 'One word'), input, h('span', { class: 'sc-label' }, 'For how many words?'), numbers, error, h('button', { class: 'button' }, 'Send clue'));
}

// Turns what a phone sent into a clue, or null. 0 means "none of ours fit".
export function readClue(word, n) {
  const clue = { word: String(word ?? '').trim().slice(0, 20), n: n === 'any' ? 'any' : Number(n) };
  return clue.word && (clue.n === 'any' || (clue.n >= 0 && clue.n <= 9)) ? clue : null;
}
